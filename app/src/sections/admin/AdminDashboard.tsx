import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatCard } from '@/components/ui-custom/StatCard';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { usePrepStore } from '@/stores/prepStore';
import {
  Target,
  Plus,
  Settings,
  BarChart3,
  Shield,
  Edit,
  Trash2,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  MapPin,
  Trophy,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  TrendingUp,
  Users,
  Vote,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { cn } from '@/lib/utils';

// @ts-ignore - Variable usada en el template
const _unused = null;

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'analyst' | 'marketing' | 'brigadista';
  avatar?: string;
  assignedSections?: number[];
  status: 'active' | 'inactive';
  lastActive?: Date;
}

export function AdminDashboard() {
  const { user } = useAuthStore();
  const { currentWorkspace, addActivityLog } = useDataStore();
  const { 
    archivoCargado, 
    municipios, 
    partidos,
    municipioSeleccionado,
    partidoSeleccionado,
    seleccionarMunicipio,
    seleccionarPartido,
    getProyeccion,
    getGanadorByMunicipio,
    getRankingByMunicipio,
    getSeccionesByMunicipio,
    getPartidoById,
  } = usePrepStore();

  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [_showMemberDialog, setShowMemberDialog] = useState(false);
  const [tempMunicipio, setTempMunicipio] = useState(municipioSeleccionado || '');
  const [tempPartido, setTempPartido] = useState(partidoSeleccionado || '');

  // Configurar workspace
  const handleConfigurarWorkspace = () => {
    if (tempMunicipio) seleccionarMunicipio(tempMunicipio);
    if (tempPartido) seleccionarPartido(tempPartido);
    
    addActivityLog({
      id: Date.now().toString(),
      userId: user?.id || '',
      userName: user?.name || 'Admin',
      action: 'Configuración de Workspace',
      details: `Municipio: ${tempMunicipio}, Partido: ${tempPartido}`,
      timestamp: new Date(),
      workspaceId: currentWorkspace?.id,
    });
    
    setShowConfigDialog(false);
  };

  // Obtener datos de proyección
  const proyeccion = (municipioSeleccionado && partidoSeleccionado) 
    ? getProyeccion(municipioSeleccionado, partidoSeleccionado)
    : null;

  const ganador = municipioSeleccionado ? getGanadorByMunicipio(municipioSeleccionado) : null;
  const ranking = municipioSeleccionado ? getRankingByMunicipio(municipioSeleccionado) : [];
  const secciones = municipioSeleccionado ? getSeccionesByMunicipio(municipioSeleccionado) : [];

  const municipioData = municipioSeleccionado 
    ? municipios.find(m => m.id === municipioSeleccionado)
    : null;

  const partidoData = partidoSeleccionado
    ? getPartidoById(partidoSeleccionado)
    : null;

  // Datos para gráfico de ranking
  const rankingData = ranking.slice(0, 6).map(r => ({
    name: r.partido,
    votos: r.votos,
    porcentaje: r.porcentaje,
    color: getPartidoById(r.partido)?.color || '#6b7280',
  }));

  // Miembros del equipo de ejemplo
  const teamMembers: TeamMember[] = [
    {
      id: '3',
      name: 'Juan Pérez',
      email: 'analista@partido.mx',
      role: 'analyst',
      assignedSections: secciones.slice(0, 5),
      status: 'active',
      lastActive: new Date(),
    },
    {
      id: '4',
      name: 'Ana López',
      email: 'marketing@partido.mx',
      role: 'marketing',
      status: 'active',
      lastActive: new Date(),
    },
    {
      id: '5',
      name: 'Pedro Sánchez',
      email: 'brigadista@partido.mx',
      role: 'brigadista',
      assignedSections: secciones.slice(0, 2),
      status: 'active',
      lastActive: new Date(),
    },
  ];

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      analyst: 'Analista',
      marketing: 'Marketing',
      brigadista: 'Brigadista',
    };
    return labels[role] || role;
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'analyst': return <BarChart3 className="w-4 h-4" />;
      case 'marketing': return <TrendingUp className="w-4 h-4" />;
      case 'brigadista': return <MapPin className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div 
                className="p-2 rounded-lg"
                style={{ backgroundColor: partidoData?.color || '#6366f1' }}
              >
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{currentWorkspace?.name || 'Mi Campaña'}</h1>
                <p className="text-sm text-gray-500">
                  {partidoData?.nombre || 'Partido no configurado'} • {municipioData?.nombre || 'Municipio no configurado'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Configurar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Configurar Workspace</DialogTitle>
                    <DialogDescription>
                      Seleccione el municipio y partido para ver las proyecciones basadas en el PREP
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    {!archivoCargado && (
                      <div className="p-3 bg-yellow-50 text-yellow-700 rounded-lg text-sm">
                        <AlertCircle className="w-4 h-4 inline mr-2" />
                        No hay datos del PREP cargados. Contacte al Super Usuario.
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <Label>Municipio</Label>
                      <Select value={tempMunicipio} onValueChange={setTempMunicipio}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione municipio" />
                        </SelectTrigger>
                        <SelectContent>
                          {municipios.map(m => (
                            <SelectItem key={m.id} value={m.id}>{m.nombre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Partido Político</Label>
                      <Select value={tempPartido} onValueChange={setTempPartido}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione partido" />
                        </SelectTrigger>
                        <SelectContent>
                          {partidos.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleConfigurarWorkspace}
                      disabled={!tempMunicipio || !tempPartido}
                    >
                      Guardar Configuración
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-gray-500">Administrador</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alerta si no está configurado */}
        {(!municipioSeleccionado || !partidoSeleccionado) && (
          <Card className="mb-8 border-l-4 border-l-yellow-500">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-yellow-100 p-3 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">Workspace no configurado</h3>
                  <p className="text-gray-500">
                    Configure el municipio y partido político para ver las proyecciones basadas en datos del PREP.
                  </p>
                </div>
                <Button onClick={() => setShowConfigDialog(true)}>
                  Configurar Ahora
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Proyección Electoral */}
        {proyeccion && (
          <Card className="mb-8 border-2" style={{ borderColor: partidoData?.color }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Vote className="w-5 h-5" style={{ color: partidoData?.color }} />
                Proyección Electoral - {partidoData?.nombre}
              </CardTitle>
              <CardDescription>
                Basado en datos del PREP para {municipioData?.nombre}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Votos Actuales (PREP)</p>
                  <p className="text-2xl font-bold">{proyeccion.votosActuales.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">{proyeccion.porcentajeActual.toFixed(2)}% de los votos</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Posición Actual</p>
                  <p className="text-2xl font-bold text-blue-600">#{proyeccion.posicion}</p>
                  <p className="text-xs text-blue-600">de {ranking.length} partidos</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Diferencia con 1°</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {proyeccion.diferenciaConPrimero > 0 ? '+' : ''}
                    {proyeccion.diferenciaConPrimero.toLocaleString()}
                  </p>
                  <p className="text-xs text-yellow-600">votos</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">Escenario Probable</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.round(proyeccion.escenarios.probable).toLocaleString()}
                  </p>
                  <p className="text-xs text-purple-600">votos proyectados</p>
                </div>
              </div>

              {/* Barra de progreso hacia la victoria */}
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Progreso hacia la mayoría</span>
                  <span className="font-medium">
                    {proyeccion.votosActuales.toLocaleString()} / {Math.round(proyeccion.votosActuales + proyeccion.votosNecesarios).toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all"
                    style={{ 
                      width: `${Math.min((proyeccion.votosActuales / (proyeccion.votosActuales + proyeccion.votosNecesarios)) * 100, 100)}%`,
                      backgroundColor: partidoData?.color 
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Se necesitan {proyeccion.votosNecesarios.toLocaleString()} votos adicionales para alcanzar la mayoría simple
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Ganador del municipio */}
        {ganador && (
          <Card className="mb-8 border-2" style={{ borderColor: getPartidoById(ganador.partido)?.color || '#6b7280' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Trophy className="w-10 h-10" style={{ color: getPartidoById(ganador.partido)?.color }} />
                  <div>
                    <p className="text-sm text-gray-500">Ganador en {municipioData?.nombre} (PREP)</p>
                    <p className="text-2xl font-bold" style={{ color: getPartidoById(ganador.partido)?.color }}>
                      {getPartidoById(ganador.partido)?.nombre}
                    </p>
                    <p className="text-sm text-gray-500">
                      {ganador.votos.toLocaleString()} votos ({ganador.porcentaje.toFixed(2)}%)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Lista Nominal</p>
                  <p className="text-xl font-bold">{municipioData?.listaNominal.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">
                    Participación: {municipioData?.participacion.toFixed(2)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Estadísticas Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Secciones"
            value={secciones.length}
            description="Secciones electorales"
            icon={<MapPin className="w-5 h-5" />}
            color="blue"
          />
          <StatCard
            title="Casillas"
            value={municipioData?.casillas || 0}
            description="Casillas en el municipio"
            icon={<Vote className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            title="Lista Nominal"
            value={municipioData?.listaNominal.toLocaleString() || '0'}
            description="Votantes registrados"
            icon={<Users className="w-5 h-5" />}
            color="purple"
          />
          <StatCard
            title="Participación"
            value={`${municipioData?.participacion.toFixed(2) || '0'}%`}
            description="Del padrón electoral"
            icon={<TrendingUp className="w-5 h-5" />}
            color="yellow"
          />
        </div>

        {/* Tabs principales */}
        <Tabs defaultValue="ranking" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="ranking">Ranking</TabsTrigger>
            <TabsTrigger value="team">Equipo</TabsTrigger>
            <TabsTrigger value="sections">Secciones</TabsTrigger>
            <TabsTrigger value="projections">Proyecciones</TabsTrigger>
          </TabsList>

          <TabsContent value="ranking" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gráfico de ranking */}
              <Card>
                <CardHeader>
                  <CardTitle>Ranking de Partidos</CardTitle>
                  <CardDescription>Distribución de votos por partido en {municipioData?.nombre}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={rankingData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={80} />
                        <Tooltip />
                        <Bar dataKey="votos" name="Votos">
                          {rankingData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Tabla de ranking */}
              <Card>
                <CardHeader>
                  <CardTitle>Resultados Detallados</CardTitle>
                  <CardDescription>Votos por partido político</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pos</TableHead>
                        <TableHead>Partido</TableHead>
                        <TableHead>Votos</TableHead>
                        <TableHead>%</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ranking.map((r, i) => (
                        <TableRow 
                          key={r.partido}
                          className={cn(
                            partidoSeleccionado === r.partido && "bg-blue-50"
                          )}
                        >
                          <TableCell className="font-bold">#{i + 1}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: getPartidoById(r.partido)?.color }}
                              />
                              {getPartidoById(r.partido)?.nombre}
                            </div>
                          </TableCell>
                          <TableCell>{r.votos.toLocaleString()}</TableCell>
                          <TableCell>{r.porcentaje.toFixed(2)}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Gestión del Equipo</CardTitle>
                    <CardDescription>Administre los miembros de su campaña</CardDescription>
                  </div>
                  <Button onClick={() => setShowMemberDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Miembro
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Miembro</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Secciones</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={member.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.id}`} />
                              <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{member.name}</p>
                              <p className="text-xs text-gray-500">{member.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="flex items-center gap-1 w-fit">
                            {getRoleIcon(member.role)}
                            {getRoleLabel(member.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {member.assignedSections ? (
                            <span className="text-sm">
                              {member.assignedSections.length} secciones
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                            {member.status === 'active' ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit className="w-4 h-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Shield className="w-4 h-4 mr-2" />
                                Cambiar Permisos
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sections" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Secciones del Municipio</CardTitle>
                <CardDescription>Listado de secciones electorales en {municipioData?.nombre}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {secciones.map(seccion => (
                    <div 
                      key={seccion}
                      className="p-3 border rounded-lg text-center hover:bg-gray-50 cursor-pointer"
                    >
                      <p className="font-bold">Sección {seccion}</p>
                      <p className="text-xs text-gray-500">Ver detalles</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projections" className="space-y-6">
            {proyeccion ? (
              <Card>
                <CardHeader>
                  <CardTitle>Análisis de Proyección Electoral</CardTitle>
                  <CardDescription>
                    Proyección detallada para {partidoData?.nombre} en {municipioData?.nombre}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    {/* Escenarios */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Escenarios de Votación</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 border rounded-lg bg-green-50">
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingUpIcon className="w-5 h-5 text-green-600" />
                            <span className="font-medium text-green-900">Optimista</span>
                          </div>
                          <p className="text-2xl font-bold text-green-600">
                            {Math.round(proyeccion.escenarios.optimista).toLocaleString()}
                          </p>
                          <p className="text-sm text-green-700">+30% sobre actual</p>
                        </div>
                        <div className="p-4 border rounded-lg bg-blue-50">
                          <div className="flex items-center gap-2 mb-2">
                            <Target className="w-5 h-5 text-blue-600" />
                            <span className="font-medium text-blue-900">Probable</span>
                          </div>
                          <p className="text-2xl font-bold text-blue-600">
                            {Math.round(proyeccion.escenarios.probable).toLocaleString()}
                          </p>
                          <p className="text-sm text-blue-700">+15% sobre actual</p>
                        </div>
                        <div className="p-4 border rounded-lg bg-red-50">
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingDown className="w-5 h-5 text-red-600" />
                            <span className="font-medium text-red-900">Pesimista</span>
                          </div>
                          <p className="text-2xl font-bold text-red-600">
                            {Math.round(proyeccion.escenarios.pesimista).toLocaleString()}
                          </p>
                          <p className="text-sm text-red-700">-5% sobre actual</p>
                        </div>
                      </div>
                    </div>

                    {/* Estrategia */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Estrategia Recomendada</h3>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-green-900">Consolidar base</p>
                            <p className="text-sm text-green-700">
                              Mantener los {proyeccion.votosActuales.toLocaleString()} votos actuales
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-yellow-900">Capturar votos adicionales</p>
                            <p className="text-sm text-yellow-700">
                              Se necesitan {proyeccion.votosNecesarios.toLocaleString()} votos para alcanzar la mayoría
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-lg text-gray-500">Configure el workspace para ver proyecciones</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
