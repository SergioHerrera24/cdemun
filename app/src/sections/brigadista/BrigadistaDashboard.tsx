import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { usePrepStore } from '@/stores/prepStore';
import { useOfflineStore } from '@/stores/offlineStore';
import { useConnection } from '@/hooks/useConnection';
import { StatusBadge } from '@/components/ui-custom/StatusBadge';
import { toast } from 'sonner';
import {
  MapPin,
  Plus,
  X,
  User,
  CheckCircle,
  History,
  Camera,
  Trophy,
  Wifi,
  WifiOff,
  RefreshCw,
  CloudUpload,
  Database,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { ElectoralSection } from '@/types';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

export function BrigadistaDashboard() {
  const { user, logout } = useAuthStore();
  const { sections, currentWorkspace } = useDataStore();
  const { 
    getCasillasBySeccion,
    getPartidoById,
  } = usePrepStore();
  const { 
    addPendingRegistration, 
    pendingRegistrations, 
    syncedRegistrations,
    getRegistrationsBySection,
    getRegistrationsToday,
  } = useOfflineStore();
  const connection = useConnection();

  const [activeTab, setActiveTab] = useState('sections');
  const [selectedSection, setSelectedSection] = useState<ElectoralSection | null>(null);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [showSyncDialog, setShowSyncDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Obtener secciones asignadas al brigadista
  const assignedSectionIds = user?.assignedSections || [];
  const assignedSections = sections.filter(s => assignedSectionIds.includes(s.id));

  // Calcular estadísticas reales basadas en registros offline
  const getSectionStats = (sectionId: number) => {
    const sectionRegistrations = getRegistrationsBySection(sectionId);
    return {
      total: sectionRegistrations.length,
      today: sectionRegistrations.filter(r => {
        const regDate = r.registeredAt ? new Date(r.registeredAt) : new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return regDate >= today;
      }).length,
    };
  };

  // Estadísticas globales del brigadista
  const totalSympathizers = assignedSectionIds.reduce((acc, id) => acc + getSectionStats(id).total, 0);
  const targetSympathizers = assignedSections.reduce((acc, s) => acc + s.targetSympathizers, 0);
  const progress = targetSympathizers > 0 ? (totalSympathizers / targetSympathizers) * 100 : 0;
  const todayRegistrations = getRegistrationsToday().length;

  // Obtener datos del PREP para una sección
  const getPrepDataForSection = (seccionId: number) => {
    const casillas = getCasillasBySeccion(seccionId);
    if (casillas.length === 0) return null;

    const votosPorPartido: Record<string, number> = {};
    let totalVotos = 0;
    let listaNominal = 0;
    let totalNulos = 0;

    casillas.forEach(c => {
      totalVotos += c.totalVotosAsentado;
      listaNominal += c.listaNominal;
      totalNulos += c.votos.NULOS;
      
      Object.entries(c.votos).forEach(([partido, votos]) => {
        if (partido !== 'NULOS' && partido !== 'NO_REGISTRADAS') {
          votosPorPartido[partido] = (votosPorPartido[partido] || 0) + (votos as number);
        }
      });
    });

    // Calcular ganador
    const ranking = Object.entries(votosPorPartido)
      .map(([partido, votos]) => ({
        partido,
        votos,
        porcentaje: totalVotos > 0 ? (votos / totalVotos) * 100 : 0,
        color: getPartidoById(partido)?.color || '#6b7280',
      }))
      .sort((a, b) => b.votos - a.votos);

    return {
      votosPorPartido,
      totalVotos,
      listaNominal,
      totalNulos,
      participacion: listaNominal > 0 ? (totalVotos / listaNominal) * 100 : 0,
      ranking,
      ganador: ranking[0] || null,
      casillas: casillas.length,
    };
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitRegistration = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (!selectedSection || !currentWorkspace) return;

    const newSympathizer = {
      sectionId: selectedSection.id,
      workspaceId: currentWorkspace.id,
      fullName: formData.get('fullName') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      inePhoto: capturedPhoto || undefined,
      votingHistory: [
        { election: '2021 Federal', party: 'No revelado' },
        { election: '2018 Estatal', party: 'No revelado' },
      ],
      proposals: formData.get('proposals') as string,
      comments: formData.get('comments') as string,
      registeredBy: user?.id || '',
      registeredAt: new Date(),
    };

    // Guardar en modo offline (sin límite de registros)
    addPendingRegistration(newSympathizer);
    
    toast.success(connection.isOnline ? 'Registro guardado' : 'Registro guardado offline', {
      description: connection.isOnline 
        ? 'El simpatizante ha sido registrado correctamente.'
        : 'El registro se sincronizará cuando haya conexión a internet.',
    });

    setShowRegistrationForm(false);
    setCapturedPhoto(null);
    
    // Si hay conexión, intentar sincronizar inmediatamente
    if (connection.isOnline) {
      connection.triggerSync();
    }
  };

  const handleManualSync = async () => {
    if (!connection.isOnline) {
      toast.error('Sin conexión', {
        description: 'No hay conexión a internet para sincronizar.',
      });
      return;
    }

    const result = await connection.triggerSync();
    
    if (result.success === 0 && result.failed === 0) {
      toast.info('No hay registros pendientes');
    }
  };

  // Renderizar indicador de conexión
  const ConnectionIndicator = () => (
    <div className={cn(
      'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
      connection.isOnline 
        ? 'bg-green-100 text-green-700' 
        : 'bg-orange-100 text-orange-700'
    )}>
      {connection.isOnline ? (
        <>
          <Wifi className="w-3 h-3" />
          <span>Online</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3" />
          <span>Offline</span>
        </>
      )}
    </div>
  );

  // Renderizar badge de sincronización pendiente
  const PendingSyncBadge = () => {
    if (connection.pendingCount === 0) return null;
    
    return (
      <button
        onClick={() => setShowSyncDialog(true)}
        className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium animate-pulse"
      >
        <CloudUpload className="w-3 h-3" />
        <span>{connection.pendingCount} pendiente{connection.pendingCount !== 1 ? 's' : ''}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header Mobile */}
      <header className="bg-green-600 text-white sticky top-0 z-10">
        <div className="px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">Brigadista</h1>
                <p className="text-xs text-green-100">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <PendingSyncBadge />
              <ConnectionIndicator />
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">Progreso de meta</span>
          <span className="text-sm font-bold">{progress.toFixed(0)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>{totalSympathizers} registrados</span>
          <span>Meta: {targetSympathizers}</span>
        </div>
        
        {/* Indicador de registros de hoy */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-600">Registros hoy:</span>
          </div>
          <span className="text-sm font-bold text-green-600">{todayRegistrations}</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="pb-24">
        {activeTab === 'sections' && (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Mis Secciones Asignadas</h2>
            
            {assignedSections.map((section) => {
              const prepData = getPrepDataForSection(section.id);
              const stats = getSectionStats(section.id);
              
              return (
                <Card 
                  key={section.id} 
                  className="overflow-hidden cursor-pointer active:scale-[0.98] transition-transform"
                  onClick={() => setSelectedSection(section)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg">Sección {section.id}</h3>
                        <p className="text-sm text-gray-500">
                          {prepData?.listaNominal.toLocaleString() || 'N/A'} votantes en lista nominal
                        </p>
                      </div>
                      <StatusBadge status={section.status} />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Mi progreso:</span>
                        <span className="font-medium">
                          {stats.total} / {section.targetSympathizers}
                        </span>
                      </div>
                      <Progress 
                        value={(stats.total / section.targetSympathizers) * 100}
                        className="h-2"
                      />
                      
                      {/* Registros de hoy */}
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>{stats.today} registros hoy</span>
                      </div>
                      
                      {prepData && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <History className="w-4 h-4 text-blue-600" />
                            <span className="text-xs font-medium text-blue-900">Datos PREP históricos:</span>
                          </div>
                          <div className="flex justify-between text-xs text-blue-700">
                            <span>Participación: {prepData.participacion.toFixed(1)}%</span>
                            <span>Casillas: {prepData.casillas}</span>
                          </div>
                          {prepData.ganador && (
                            <div className="flex items-center gap-2 mt-1">
                              <Trophy className="w-3 h-3 text-blue-600" />
                              <span className="text-xs text-blue-700">
                                Ganador: {getPartidoById(prepData.ganador.partido)?.nombre} ({prepData.ganador.porcentaje.toFixed(1)}%)
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {assignedSections.length === 0 && (
              <div className="text-center py-12">
                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No tienes secciones asignadas</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'register' && (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Registrar Simpatizante</h2>
            
            {/* Estado de conexión */}
            {!connection.isOnline && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                <WifiOff className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-orange-800">Modo offline activo</p>
                  <p className="text-xs text-orange-600">
                    Los registros se guardarán localmente y se sincronizarán automáticamente cuando haya conexión.
                  </p>
                </div>
              </div>
            )}
            
            {/* Selector de sección rápido */}
            <div className="grid grid-cols-2 gap-3">
              {assignedSections.map((section) => {
                const stats = getSectionStats(section.id);
                return (
                  <Button
                    key={section.id}
                    variant={selectedSection?.id === section.id ? 'default' : 'outline'}
                    className={cn(
                      'h-auto py-3 flex flex-col items-start',
                      selectedSection?.id === section.id && 'bg-green-600'
                    )}
                    onClick={() => setSelectedSection(section)}
                  >
                    <span className="font-bold">Sección {section.id}</span>
                    <span className="text-xs opacity-80">
                      {stats.total} / {section.targetSympathizers}
                    </span>
                  </Button>
                );
              })}
            </div>

            {selectedSection ? (
              <Card>
                <CardContent className="p-4">
                  <form onSubmit={handleSubmitRegistration} className="space-y-4">
                    {/* Foto INE */}
                    <div>
                      <Label className="mb-2 block">Foto de INE</Label>
                      <div 
                        className={cn(
                          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
                          capturedPhoto ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400'
                        )}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {capturedPhoto ? (
                          <div className="relative">
                            <img 
                              src={capturedPhoto} 
                              alt="INE capturada" 
                              className="max-h-40 mx-auto rounded"
                            />
                            <button
                              type="button"
                              className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCapturedPhoto(null);
                              }}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <Camera className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600">Toca para capturar INE</p>
                            <p className="text-xs text-gray-400 mt-1">Frente y reverso</p>
                          </>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={handlePhotoCapture}
                        />
                      </div>
                    </div>

                    {/* Datos personales */}
                    <div>
                      <Label htmlFor="fullName" className="mb-1 block">Nombre Completo *</Label>
                      <Input 
                        id="fullName" 
                        name="fullName" 
                        placeholder="Ej. María García López"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="phone" className="mb-1 block">Teléfono</Label>
                        <Input 
                          id="phone" 
                          name="phone" 
                          type="tel"
                          placeholder="55 1234 5678"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="mb-1 block">Correo</Label>
                        <Input 
                          id="email" 
                          name="email" 
                          type="email"
                          placeholder="opcional"
                        />
                      </div>
                    </div>

                    {/* Contexto histórico */}
                    {(() => {
                      const prepData = getPrepDataForSection(selectedSection.id);
                      return prepData ? (
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <History className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-900">Contexto de la Casilla</span>
                          </div>
                          <div className="text-xs text-blue-700 space-y-1">
                            <p>• Lista nominal: {prepData.listaNominal.toLocaleString()}</p>
                            <p>• Participación histórica: {prepData.participacion.toFixed(1)}%</p>
                            <p>• Total votos: {prepData.totalVotos.toLocaleString()}</p>
                            {prepData.ganador && (
                              <p>• Último ganador: {getPartidoById(prepData.ganador.partido)?.nombre}</p>
                            )}
                          </div>
                        </div>
                      ) : null;
                    })()}

                    {/* Propuestas */}
                    <div>
                      <Label htmlFor="proposals" className="mb-1 block">Propuestas del Ciudadano</Label>
                      <textarea
                        id="proposals"
                        name="proposals"
                        rows={3}
                        className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="¿Qué propuestas le interesan al ciudadano?"
                      />
                    </div>

                    {/* Comentarios */}
                    <div>
                      <Label htmlFor="comments" className="mb-1 block">Comentarios Adicionales</Label>
                      <textarea
                        id="comments"
                        name="comments"
                        rows={2}
                        className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Observaciones, preocupaciones, etc."
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full bg-green-600 hover:bg-green-700"
                      size="lg"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Registrar Simpatizante
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg">
                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Selecciona una sección para comenzar</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Historial de Registros</h2>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">
                  {pendingRegistrations.length + syncedRegistrations.length} total
                </span>
              </div>
            </div>
            
            {/* Registros pendientes */}
            {pendingRegistrations.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-orange-600 flex items-center gap-2">
                  <CloudUpload className="w-4 h-4" />
                  Pendientes de sincronización ({pendingRegistrations.length})
                </h3>
                {pendingRegistrations.slice(0, 10).map((reg) => (
                  <Card key={reg.id} className="border-orange-200 bg-orange-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-orange-100 text-orange-700">
                            {reg.data.fullName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{reg.data.fullName}</p>
                          <p className="text-xs text-gray-500">
                            Sección {reg.data.sectionId} • 
                            {new Date(reg.createdAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <WifiOff className="w-4 h-4 text-orange-400" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {pendingRegistrations.length > 10 && (
                  <p className="text-center text-xs text-gray-500">
                    Y {pendingRegistrations.length - 10} registros más...
                  </p>
                )}
              </div>
            )}
            
            {/* Registros sincronizados */}
            {syncedRegistrations.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-green-600 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Sincronizados ({syncedRegistrations.length})
                </h3>
                {syncedRegistrations.slice(0, 10).map((reg) => (
                  <Card key={reg.id}>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-green-100 text-green-700">
                            {reg.fullName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{reg.fullName}</p>
                          <p className="text-xs text-gray-500">
                            Sección {reg.sectionId} • 
                            {reg.registeredAt ? new Date(reg.registeredAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                          </p>
                        </div>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {syncedRegistrations.length > 10 && (
                  <p className="text-center text-xs text-gray-500">
                    Y {syncedRegistrations.length - 10} registros más...
                  </p>
                )}
              </div>
            )}

            {pendingRegistrations.length === 0 && syncedRegistrations.length === 0 && (
              <div className="text-center py-12">
                <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No hay registros aún</p>
                <p className="text-sm text-gray-400">Comienza registrando simpatizantes</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-4 space-y-4">
            {/* Perfil del brigadista */}
            <Card>
              <CardContent className="p-6 text-center">
                <Avatar className="w-24 h-24 mx-auto mb-4">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback className="text-2xl bg-green-100 text-green-700">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold">{user?.name}</h2>
                <p className="text-gray-500">Brigadista de Campaña</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Activo
                  </span>
                  <ConnectionIndicator />
                </div>
              </CardContent>
            </Card>

            {/* Estado de sincronización */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Estado de Sincronización
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Estado de conexión</span>
                  <ConnectionIndicator />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Registros pendientes</span>
                  <span className={cn(
                    "font-bold",
                    connection.pendingCount > 0 ? "text-orange-600" : "text-green-600"
                  )}>
                    {connection.pendingCount}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Registros sincronizados</span>
                  <span className="font-bold text-green-600">{syncedRegistrations.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Última sincronización</span>
                  <span className="text-sm text-gray-500">
                    {connection.lastSync 
                      ? new Date(connection.lastSync).toLocaleString('es-MX', { 
                          hour: '2-digit', 
                          minute: '2-digit',
                          day: '2-digit',
                          month: 'short'
                        })
                      : 'Nunca'
                    }
                  </span>
                </div>
                
                {connection.pendingCount > 0 && (
                  <Button 
                    onClick={handleManualSync}
                    disabled={!connection.isOnline || connection.isSyncing}
                    className="w-full"
                    variant={connection.isOnline ? "default" : "outline"}
                  >
                    {connection.isSyncing ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Sincronizando...
                      </>
                    ) : (
                      <>
                        <CloudUpload className="w-4 h-4 mr-2" />
                        Sincronizar ahora
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Estadísticas personales */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Mis Estadísticas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Secciones asignadas</span>
                  <span className="font-bold text-lg">{assignedSectionIds.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total registrados</span>
                  <span className="font-bold text-lg text-green-600">{totalSympathizers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Registros hoy</span>
                  <span className="font-bold text-lg">{todayRegistrations}</span>
                </div>
              </CardContent>
            </Card>

            {/* Secciones asignadas con datos PREP */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Mis Secciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {assignedSectionIds.map(id => {
                  const prepData = getPrepDataForSection(id);
                  const stats = getSectionStats(id);
                  return (
                    <div key={id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Sección {id}</span>
                        {prepData?.ganador && (
                          <span 
                            className="text-xs px-2 py-1 rounded-full text-white"
                            style={{ backgroundColor: prepData.ganador.color }}
                          >
                            {getPartidoById(prepData.ganador.partido)?.nombre}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>{stats.total} registrados</span>
                        {prepData && (
                          <>
                            <span>LN: {prepData.listaNominal.toLocaleString()}</span>
                            <span>Part: {prepData.participacion.toFixed(1)}%</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Button variant="outline" className="w-full" onClick={() => logout()}>
              Cerrar Sesión
            </Button>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t px-2 py-2">
        <div className="flex justify-around items-center">
          <button
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              activeTab === 'sections' ? 'text-green-600 bg-green-50' : 'text-gray-500'
            )}
            onClick={() => setActiveTab('sections')}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-xs mt-0.5">Secciones</span>
          </button>
          
          <button
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              activeTab === 'register' ? 'text-green-600 bg-green-50' : 'text-gray-500'
            )}
            onClick={() => setActiveTab('register')}
          >
            <div className={cn(
              'p-2 rounded-full -mt-6 border-4 border-gray-100',
              activeTab === 'register' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
            )}>
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-xs mt-0.5">Registrar</span>
          </button>
          
          <button
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              activeTab === 'history' ? 'text-green-600 bg-green-50' : 'text-gray-500'
            )}
            onClick={() => setActiveTab('history')}
          >
            <History className="w-5 h-5" />
            <span className="text-xs mt-0.5">Historial</span>
          </button>
          
          <button
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              activeTab === 'profile' ? 'text-green-600 bg-green-50' : 'text-gray-500'
            )}
            onClick={() => setActiveTab('profile')}
          >
            <User className="w-5 h-5" />
            <span className="text-xs mt-0.5">Perfil</span>
          </button>
        </div>
      </nav>

      {/* Sheet de detalle de sección */}
      <Sheet open={!!selectedSection && !showRegistrationForm} onOpenChange={() => setSelectedSection(null)}>
        <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
          {selectedSection && (() => {
            const prepData = getPrepDataForSection(selectedSection.id);
            const stats = getSectionStats(selectedSection.id);
            
            return (
              <>
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Sección {selectedSection.id}
                  </SheetTitle>
                  <SheetDescription>
                    {prepData?.listaNominal.toLocaleString() || 'N/A'} votantes en lista nominal
                  </SheetDescription>
                </SheetHeader>
                
                <div className="mt-6 space-y-6">
                  {/* Estado */}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Estado actual:</span>
                    <StatusBadge status={selectedSection.status} />
                  </div>

                  {/* Progreso de la campaña */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Mi progreso</span>
                      <span className="font-medium">
                        {((stats.total / selectedSection.targetSympathizers) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <Progress 
                      value={(stats.total / selectedSection.targetSympathizers) * 100}
                      className="h-3"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {stats.total} de {selectedSection.targetSympathizers} meta
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      {stats.today} registros hoy
                    </p>
                  </div>

                  {/* Datos del PREP */}
                  {prepData && (
                    <>
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-3 flex items-center gap-2">
                          <History className="w-4 h-4" />
                          Datos Históricos PREP
                        </h4>
                        
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="text-center p-2 bg-white rounded">
                            <p className="text-xs text-gray-500">Participación</p>
                            <p className="text-lg font-bold text-blue-600">{prepData.participacion.toFixed(1)}%</p>
                          </div>
                          <div className="text-center p-2 bg-white rounded">
                            <p className="text-xs text-gray-500">Casillas</p>
                            <p className="text-lg font-bold text-blue-600">{prepData.casillas}</p>
                          </div>
                        </div>

                        {/* Ranking de partidos */}
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-blue-700">Resultados históricos:</p>
                          {prepData.ranking.slice(0, 4).map((r, i) => (
                            <div key={r.partido} className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">#{i + 1}</span>
                                <div 
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: r.color }}
                                />
                                <span className="text-gray-700">{getPartidoById(r.partido)?.nombre}</span>
                              </div>
                              <span className="font-medium">{r.votos.toLocaleString()} ({r.porcentaje.toFixed(1)}%)</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Gráfico de resultados */}
                      <div className="h-[200px]">
                        <p className="text-sm font-medium mb-2">Distribución de votos histórica:</p>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={prepData.ranking.slice(0, 5)}
                              cx="50%"
                              cy="50%"
                              innerRadius={40}
                              outerRadius={70}
                              paddingAngle={5}
                              dataKey="votos"
                            >
                              {prepData.ranking.slice(0, 5).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </>
                  )}

                  {/* Botones de acción */}
                  <div className="space-y-3">
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        setShowRegistrationForm(true);
                      }}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Registrar Simpatizante
                    </Button>
                  </div>
                </div>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>

      {/* Diálogo de sincronización */}
      <Dialog open={showSyncDialog} onOpenChange={setShowSyncDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CloudUpload className="w-5 h-5" />
              Sincronización Pendiente
            </DialogTitle>
            <DialogDescription>
              Tienes {connection.pendingCount} registro{connection.pendingCount !== 1 ? 's' : ''} pendiente{connection.pendingCount !== 1 ? 's' : ''} de sincronización.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {!connection.isOnline ? (
              <div className="p-4 bg-orange-50 rounded-lg flex items-start gap-3">
                <WifiOff className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-orange-800">Sin conexión a internet</p>
                  <p className="text-sm text-orange-600">
                    Los registros se sincronizarán automáticamente cuando detectemos conexión.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-green-50 rounded-lg flex items-start gap-3">
                <Wifi className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">Conexión disponible</p>
                  <p className="text-sm text-green-600">
                    Puedes sincronizar los registros ahora.
                  </p>
                </div>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowSyncDialog(false)}
              >
                Cerrar
              </Button>
              {connection.isOnline && (
                <Button 
                  className="flex-1"
                  onClick={async () => {
                    await handleManualSync();
                    setShowSyncDialog(false);
                  }}
                  disabled={connection.isSyncing}
                >
                  {connection.isSyncing ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Sincronizando...
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-4 h-4 mr-2" />
                      Sincronizar ahora
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
