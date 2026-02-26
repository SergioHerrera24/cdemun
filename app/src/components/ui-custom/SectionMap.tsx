import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { ElectoralSection } from '@/types';
import { cn } from '@/lib/utils';

interface SectionMapProps {
  sections: ElectoralSection[];
  height?: string;
  showHeatmap?: boolean;
  onSectionClick?: (section: ElectoralSection) => void;
}

// Componente para ajustar la vista del mapa
function MapBounds({ sections }: { sections: ElectoralSection[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (sections.length > 0) {
      const bounds = sections.map(s => [s.location.lat, s.location.lng]);
      // @ts-ignore
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [sections, map]);
  
  return null;
}

export function SectionMap({ sections, height = '400px', showHeatmap = false, onSectionClick }: SectionMapProps) {
  const getColorByStatus = (status: ElectoralSection['status']) => {
    switch (status) {
      case 'bien': return '#22c55e';
      case 'regular': return '#eab308';
      case 'critico': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getRadius = (section: ElectoralSection) => {
    if (showHeatmap) {
      // Radio basado en intensidad de calor (inversamente proporcional a la simpatía)
      const intensity = 100 - section.sympathyScore;
      return 10 + (intensity / 100) * 30;
    }
    return 12;
  };

  const getOpacity = (section: ElectoralSection) => {
    if (showHeatmap) {
      const intensity = 100 - section.sympathyScore;
      return 0.3 + (intensity / 100) * 0.5;
    }
    return 0.8;
  };

  // Centro por defecto (Ciudad de México)
  const defaultCenter: [number, number] = [19.4326, -99.1332];

  return (
    <MapContainer
      center={defaultCenter}
      zoom={11}
      style={{ height, width: '100%', borderRadius: '8px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapBounds sections={sections} />
      
      {sections.map((section) => (
        <CircleMarker
          key={section.id}
          center={[section.location.lat, section.location.lng]}
          radius={getRadius(section)}
          fillColor={getColorByStatus(section.status)}
          color={getColorByStatus(section.status)}
          weight={2}
          opacity={1}
          fillOpacity={getOpacity(section)}
          eventHandlers={{
            click: () => onSectionClick?.(section),
          }}
        >
          <Popup>
            <div className="p-2 min-w-[200px]">
              <h3 className="font-bold text-lg mb-2">Sección {section.id}</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Votantes:</span> {section.totalVoters.toLocaleString()}</p>
                <p><span className="font-medium">Simpatía:</span> {section.sympathyScore.toFixed(1)}%</p>
                <p><span className="font-medium">Simpatizantes:</span> {section.registeredSympathizers} / {section.targetSympathizers}</p>
                <p>
                  <span className="font-medium">Estado:</span>{' '}
                  <span className={cn(
                    'px-2 py-0.5 rounded text-xs font-medium',
                    section.status === 'bien' ? 'bg-green-100 text-green-800' :
                    section.status === 'regular' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  )}>
                    {section.status.toUpperCase()}
                  </span>
                </p>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
