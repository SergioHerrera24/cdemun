import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PrepCasilla, PrepMunicipio, PrepPartido, PrepResumen, ProyeccionElectoral } from '@/types/prep';
import { calcularVotosParaGanar } from '@/utils/prepParser';

interface PrepState {
  // Datos del PREP cargados
  casillas: PrepCasilla[];
  municipios: PrepMunicipio[];
  partidos: PrepPartido[];
  resumen: PrepResumen | null;
  archivoCargado: boolean;
  fechaCarga: Date | null;
  
  // Configuración del workspace
  municipioSeleccionado: string | null;
  partidoSeleccionado: string | null;
  
  // Acciones
  setPrepData: (data: { casillas: PrepCasilla[]; municipios: PrepMunicipio[]; partidos: PrepPartido[]; resumen: PrepResumen }) => void;
  seleccionarMunicipio: (id: string) => void;
  seleccionarPartido: (id: string) => void;
  clearPrepData: () => void;
  
  // Selectores
  getCasillasByMunicipio: (municipioId: string) => PrepCasilla[];
  getCasillasBySeccion: (seccion: number) => PrepCasilla[];
  getMunicipioById: (id: string) => PrepMunicipio | undefined;
  getPartidoById: (id: string) => PrepPartido | undefined;
  getSeccionesByMunicipio: (municipioId: string) => number[];
  getProyeccion: (municipioId: string, partidoId: string) => ProyeccionElectoral | null;
  getGanadorByMunicipio: (municipioId: string) => { partido: string; votos: number; porcentaje: number } | null;
  getRankingByMunicipio: (municipioId: string) => { partido: string; votos: number; porcentaje: number }[];
}

export const usePrepStore = create<PrepState>()(
  persist(
    (set, get) => ({
      casillas: [],
      municipios: [],
      partidos: [],
      resumen: null,
      archivoCargado: false,
      fechaCarga: null,
      municipioSeleccionado: null,
      partidoSeleccionado: null,

      setPrepData: (data) => set({
        casillas: data.casillas,
        municipios: data.municipios,
        partidos: data.partidos,
        resumen: data.resumen,
        archivoCargado: true,
        fechaCarga: new Date(),
      }),

      seleccionarMunicipio: (id) => set({ municipioSeleccionado: id }),
      seleccionarPartido: (id) => set({ partidoSeleccionado: id }),

      clearPrepData: () => set({
        casillas: [],
        municipios: [],
        partidos: [],
        resumen: null,
        archivoCargado: false,
        fechaCarga: null,
        municipioSeleccionado: null,
        partidoSeleccionado: null,
      }),

      getCasillasByMunicipio: (municipioId) => {
        return get().casillas.filter(c => c.idMunicipio === municipioId);
      },

      getCasillasBySeccion: (seccion) => {
        return get().casillas.filter(c => c.seccion === seccion);
      },

      getMunicipioById: (id) => {
        return get().municipios.find(m => m.id === id);
      },

      getPartidoById: (id) => {
        return get().partidos.find(p => p.id === id);
      },

      getSeccionesByMunicipio: (municipioId) => {
        const casillasMun = get().casillas.filter(c => c.idMunicipio === municipioId);
        const secciones = new Set(casillasMun.map(c => c.seccion));
        return Array.from(secciones).sort((a, b) => a - b);
      },

      getProyeccion: (municipioId, partidoId) => {
        const municipio = get().getMunicipioById(municipioId);
        if (!municipio) return null;

        const votosPartido = municipio.votosPorPartido[partidoId] || 0;
        const ranking = get().getRankingByMunicipio(municipioId);
        const primerLugar = ranking[0];
        
        const calculo = calcularVotosParaGanar(
          votosPartido,
          municipio.listaNominal,
          primerLugar?.votos || 0
        );

        const posicion = ranking.findIndex(r => r.partido === partidoId) + 1;

        return {
          votosActuales: votosPartido,
          votosNecesarios: calculo.votosNecesarios,
          porcentajeActual: municipio.votosTotales > 0 ? (votosPartido / municipio.votosTotales) * 100 : 0,
          porcentajeNecesario: calculo.porcentajeNecesario,
          posicion,
          diferenciaConPrimero: calculo.diferenciaConPrimero,
          esPosibleGanar: calculo.esPosible,
          escenarios: {
            optimista: votosPartido * 1.3,
            probable: votosPartido * 1.15,
            pesimista: votosPartido * 0.95,
          },
        };
      },

      getGanadorByMunicipio: (municipioId) => {
        const municipio = get().getMunicipioById(municipioId);
        if (!municipio) return null;

        const entries = Object.entries(municipio.votosPorPartido);
        if (entries.length === 0) return null;

        const ganador = entries.sort((a, b) => b[1] - a[1])[0];
        return {
          partido: ganador[0],
          votos: ganador[1],
          porcentaje: municipio.votosTotales > 0 ? (ganador[1] / municipio.votosTotales) * 100 : 0,
        };
      },

      getRankingByMunicipio: (municipioId) => {
        const municipio = get().getMunicipioById(municipioId);
        if (!municipio) return [];

        return Object.entries(municipio.votosPorPartido)
          .map(([partido, votos]) => ({
            partido,
            votos,
            porcentaje: municipio.votosTotales > 0 ? (votos / municipio.votosTotales) * 100 : 0,
          }))
          .sort((a, b) => b.votos - a.votos);
      },
    }),
    {
      name: 'prep-storage',
    }
  )
);
