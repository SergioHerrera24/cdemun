import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { StatCard } from '@/components/ui-custom/StatCard';
import { StatusBadge } from '@/components/ui-custom/StatusBadge';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { usePrepStore } from '@/stores/prepStore';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  Filter,
  Search,
  Download,
  RefreshCw,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Scale,
  History,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { cn } from '@/lib/utils';

export function AnalystDashboard() {
  const { user } = useAuthStore();
  const { sections } = useDataStore();
  const { 
    archivoCargado,
    getCasillasBySeccion,
    partidoSeleccionado,
  } = usePrepStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'bien' | 'regular' | 'critico'>('all');
  const [selectedSection, setSelectedSection] = useState<number | null>(null);

  // Obtener secciones asignadas al analista
  const assignedSectionIds = user?.assignedSections || [];
  const assignedSections = sections.filter(s => assignedSectionIds.includes(s.id));

  // Filtrar secciones
  const filteredSections = useMemo(() => {
    return assignedSections.filter(section => {
      const matchesSearch = section.id.toString().includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || section.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [assignedSections, searchTerm, statusFilter]);

  // Estadísticas
  const totalSections = assignedSections.length;
  const criticalSections = assignedSections.filter(s => s.status === 'critico').length;
  const regularSections = assignedSections.filter(s => s.status === 'regular').length;
  const goodSections = assignedSections.filter(s => s.status === 'bien').length;

  const totalSympathizers = assignedSections.reduce((acc, s) => acc + s.registeredSympathizers, 0);
  const targetSympathizers = assignedSections.reduce((acc, s) => acc + s.targetSympathizers, 0);
  const progressPercentage = targetSympathizers > 0 ? (totalSympathizers / targetSympathizers) * 100 : 0;

  const avgSympathyScore = assignedSections.length > 0 
    ? assignedSections.reduce((acc, s) => acc + s.sympathyScore, 0) / assignedSections.length 
    : 0;

  // Comparativa PREP vs Campaña por sección
  const comparativaData = assignedSections.map(s => {
    const casillasPrep = getCasillasBySeccion(s.id);
    const votosPrep = casillasPrep.reduce((acc: number, c: { votos: Record<string, number> }) => {
      const votosPartido = partidoSeleccionado ? (c.votos[partidoSeleccionado] || 0) : 0;
      return acc + votosPartido;
    }, 0);
    
    return {
      seccion: s.id,
      votosPrep,
      simpatizantes: s.registeredSympathizers,
      meta: s.targetSympathizers,
      brecha: s.targetSympathizers - s.registeredSympathizers,
      variacion: votosPrep > 0 ? ((s.registeredSympathizers - votosPrep) / votosPrep) * 100 : 0,
    };
  });

  // Datos para gráficos
  const sectionStatusData = [
    { name: 'Bien', value: goodSections, color: '#22c55e' },
    { name: 'Regular', value: regularSections, color: '#eab308' },
    { name: 'Crítico', value: criticalSections, color: '#ef4444' },
  ];

  // Secciones que necesitan atención
  const sectionsNeedingAttention = assignedSections
    .filter(s => s.status === 'critico' || (s.registeredSympathizers / s.targetSympathizers) < 0.3)
    .slice(0, 5);

  // Obtener datos de una sección específica del PREP
  const getPrepSectionData = (seccionId: number) => {
    const casillas = getCasillasBySeccion(seccionId);
    if (casillas.length === 0) return null;

    const votosPorPartido: Record<string, number> = {};
    let totalVotos = 0;
    let listaNominal = 0;

    casillas.forEach((c: { totalVotosAsentado: number; listaNominal: number; votos: Record<string, number> }) => {
      totalVotos += c.totalVotosAsentado;
      listaNominal += c.listaNominal;
      Object.entries(c.votos).forEach(([partido, votos]) => {
        if (partido !== 'NULOS' && partido !== 'NO_REGISTRADAS') {
          votosPorPartido[partido] = (votosPorPartido[partido] || 0) + votos;
        }
      });
    });

    const ganador = Object.entries(votosPorPartido).sort((a, b) => b[1] - a[1])[0];

    return {
      votosPorPartido,
      totalVotos,
      listaNominal,
      participacion: listaNominal > 0 ? (totalVotos / listaNominal) * 100 : 0,
      ganador: ganador ? { partido: ganador[0], votos: ganador[1] } : null,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 p-2 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Panel de Análisis</h1>
                <p className="text-sm text-gray-500">
                  {totalSections} secciones asignadas • {user?.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Actualizar
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alerta si no hay PREP */}
        {!archivoCargado && (
          <Card className="mb-8 border-l-4 border-l-yellow-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <p className="text-sm text-yellow-700">
                  No hay datos del PREP cargados. La comparativa histórica no estará disponible.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Progreso General"
            value={`${progressPercentage.toFixed(1)}%`}
            description={`${totalSympathizers.toLocaleString()} de ${targetSympathizers.toLocaleString()}`}
            trend={progressPercentage > 50 ? 'up' : 'down'}
            trendValue={`${(progressPercentage - 50).toFixed(1)}% vs meta`}
            icon={<Target className="w-5 h-5" />}
            color={progressPercentage > 60 ? 'green' : progressPercentage > 30 ? 'yellow' : 'red'}
          />
          <StatCard
            title="Secciones Críticas"
            value={criticalSections}
            description={`de ${totalSections} secciones asignadas`}
            trend={criticalSections > 0 ? 'down' : 'up'}
            trendValue={criticalSections > 0 ? 'Requiere atención' : 'Excelente'}
            icon={<AlertTriangle className="w-5 h-5" />}
            color={criticalSections > 3 ? 'red' : criticalSections > 0 ? 'yellow' : 'green'}
          />
          <StatCard
            title="Promedio de Simpatía"
            value={`${avgSympathyScore.toFixed(1)}%`}
            description="Score promedio en secciones"
            trend={avgSympathyScore > 50 ? 'up' : 'down'}
            trendValue={`${(avgSympathyScore - 50).toFixed(1)}% vs referencia`}
            icon={<Activity className="w-5 h-5" />}
            color={avgSympathyScore > 60 ? 'green' : avgSympathyScore > 40 ? 'yellow' : 'red'}
          />
          <StatCard
            title="Comparativa PREP"
            value={archivoCargado ? 'Activa' : 'No disponible'}
            description={archivoCargado ? 'Datos históricos cargados' : 'Sin datos de referencia'}
            icon={<Scale className="w-5 h-5" />}
            color={archivoCargado ? 'green' : 'blue'}
          />
        </div>

        {/* Tabs principales */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="comparativa">Comparativa PREP</TabsTrigger>
            <TabsTrigger value="sections">Secciones</TabsTrigger>
            <TabsTrigger value="trends">Tendencias</TabsTrigger>
            <TabsTrigger value="alerts">Alertas</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Distribución de Estado */}
              <Card>
                <CardHeader>
                  <CardTitle>Distribución de Estado</CardTitle>
                  <CardDescription>Semaforización de secciones</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={sectionStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {sectionStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-4">
                    {sectionStatusData.map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm">{item.name}: {item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Progreso por Sección */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Progreso por Sección</CardTitle>
                  <CardDescription>Simpatizantes registrados vs meta</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparativaData.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="seccion" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="simpatizantes" fill="#3b82f6" name="Registrados" />
                        <Bar dataKey="meta" fill="#10b981" name="Meta" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Secciones que requieren atención */}
            <Card className="border-red-200">
              <CardHeader className="bg-red-50">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <CardTitle className="text-red-900">Secciones que Requieren Atención Inmediata</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {sectionsNeedingAttention.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sectionsNeedingAttention.map((section) => (
                      <div 
                        key={section.id} 
                        className="p-4 border border-red-200 rounded-lg bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                        onClick={() => setSelectedSection(section.id)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-bold text-lg">Sección {section.id}</span>
                          <StatusBadge status={section.status} />
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Progreso:</span>
                            <span className="font-medium">
                              {((section.registeredSympathizers / section.targetSympathizers) * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Simpatizantes:</span>
                            <span className="font-medium">
                              {section.registeredSympathizers} / {section.targetSympathizers}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Score de simpatía:</span>
                            <span className="font-medium">{section.sympathyScore.toFixed(1)}%</span>
                          </div>
                        </div>
                        <Progress 
                          value={(section.registeredSympathizers / section.targetSympathizers) * 100}
                          className="mt-3 h-2"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                    <p className="text-lg font-medium text-green-800">¡Excelente!</p>
                    <p className="text-gray-600">No hay secciones que requieran atención inmediata</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comparativa" className="space-y-6">
            {archivoCargado ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Scale className="w-5 h-5" />
                      Comparativa Campaña vs PREP
                    </CardTitle>
                    <CardDescription>
                      Comparación entre simpatizantes registrados y votos históricos del PREP
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={comparativaData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="seccion" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="votosPrep" fill="#8b5cf6" name="Votos PREP (histórico)" />
                          <Bar dataKey="simpatizantes" fill="#3b82f6" name="Simpatizantes (campaña)" />
                          <Bar dataKey="meta" fill="#10b981" name="Meta" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Variación por Sección</CardTitle>
                    <CardDescription>
                      Diferencia porcentual entre campaña actual y votos del PREP
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Sección</TableHead>
                          <TableHead>Votos PREP</TableHead>
                          <TableHead>Simpatizantes</TableHead>
                          <TableHead>Meta</TableHead>
                          <TableHead>Variación</TableHead>
                          <TableHead>Estado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {comparativaData.map((data) => (
                          <TableRow key={data.seccion}>
                            <TableCell className="font-medium">{data.seccion}</TableCell>
                            <TableCell>{data.votosPrep.toLocaleString()}</TableCell>
                            <TableCell>{data.simpatizantes.toLocaleString()}</TableCell>
                            <TableCell>{data.meta.toLocaleString()}</TableCell>
                            <TableCell>
                              <span className={cn(
                                'flex items-center gap-1',
                                data.variacion > 0 ? 'text-green-600' : 'text-red-600'
                              )}>
                                {data.variacion > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                {Math.abs(data.variacion).toFixed(1)}%
                              </span>
                            </TableCell>
                            <TableCell>
                              {data.simpatizantes >= data.meta ? (
                                <Badge className="bg-green-100 text-green-800">Meta alcanzada</Badge>
                              ) : data.simpatizantes >= data.votosPrep ? (
                                <Badge className="bg-blue-100 text-blue-800">Supera PREP</Badge>
                              ) : (
                                <Badge className="bg-yellow-100 text-yellow-800">Por debajo</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-lg text-gray-500">No hay datos del PREP disponibles</p>
                  <p className="text-sm text-gray-400">Contacte al Super Usuario para cargar los datos históricos</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="sections" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle>Listado de Secciones Asignadas</CardTitle>
                    <CardDescription>Detalle completo de cada sección electoral</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Buscar sección..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 w-48"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                      <SelectTrigger className="w-40">
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="bien">Bien</SelectItem>
                        <SelectItem value="regular">Regular</SelectItem>
                        <SelectItem value="critico">Crítico</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sección</TableHead>
                      <TableHead>Simpatizantes</TableHead>
                      <TableHead>Progreso</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Score</TableHead>
                      {archivoCargado && <TableHead>Votos PREP</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSections.map((section) => {
                      const progress = (section.registeredSympathizers / section.targetSympathizers) * 100;
                      const prepData = archivoCargado ? getPrepSectionData(section.id) : null;
                      const votosPrep = prepData?.votosPorPartido[partidoSeleccionado || ''] || 0;
                      
                      return (
                        <TableRow 
                          key={section.id}
                          className={cn(
                            'cursor-pointer hover:bg-gray-50',
                            selectedSection === section.id && 'bg-blue-50'
                          )}
                          onClick={() => setSelectedSection(section.id)}
                        >
                          <TableCell className="font-medium">{section.id}</TableCell>
                          <TableCell>
                            {section.registeredSympathizers} / {section.targetSympathizers}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={progress} className="w-20" />
                              <span className="text-xs">{progress.toFixed(0)}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={section.status} />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div 
                                className={cn(
                                  'w-2 h-2 rounded-full',
                                  section.sympathyScore > 70 ? 'bg-green-500' :
                                  section.sympathyScore > 40 ? 'bg-yellow-500' : 'bg-red-500'
                                )}
                              />
                              <span className="text-sm">{section.sympathyScore.toFixed(1)}%</span>
                            </div>
                          </TableCell>
                          {archivoCargado && (
                            <TableCell>
                              {votosPrep > 0 ? (
                                <span className={cn(
                                  section.registeredSympathizers >= votosPrep ? 'text-green-600' : 'text-yellow-600'
                                )}>
                                  {votosPrep.toLocaleString()}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tendencia de Registros</CardTitle>
                  <CardDescription>Evolución diaria de simpatizantes registrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={comparativaData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="seccion" />
                        <YAxis />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="simpatizantes" 
                          stroke="#3b82f6" 
                          fill="#3b82f6" 
                          fillOpacity={0.3}
                          name="Registrados"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="meta" 
                          stroke="#10b981" 
                          fill="#10b981" 
                          fillOpacity={0.1}
                          name="Meta"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Brecha por Sección</CardTitle>
                  <CardDescription>Diferencia entre meta y simpatizantes registrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparativaData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="seccion" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="brecha" fill="#ef4444" name="Brecha" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  Alertas y Notificaciones
                </CardTitle>
                <CardDescription>Sistema de alertas automáticas basado en umbrales</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {criticalSections > 0 && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-red-900">
                            {criticalSections} secciones en estado CRÍTICO
                          </p>
                          <p className="text-sm text-red-700 mt-1">
                            Estas secciones tienen un score de simpatía menor al 40%. 
                            Se recomienda asignar más recursos de campaña.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {progressPercentage < 50 && (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <TrendingDown className="w-5 h-5 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-yellow-900">
                            Progreso general por debajo del 50%
                          </p>
                          <p className="text-sm text-yellow-700 mt-1">
                            El progreso actual es de {progressPercentage.toFixed(1)}%. 
                            Considere aumentar la frecuencia de visitas a secciones.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {archivoCargado && comparativaData.some(d => d.simpatizantes < d.votosPrep * 0.8) && (
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <TrendingDown className="w-5 h-5 text-orange-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-orange-900">
                            Secciones por debajo del histórico
                          </p>
                          <p className="text-sm text-orange-700 mt-1">
                            Hay secciones donde los simpatizantes registrados están por debajo 
                            del 80% de los votos históricos del PREP.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {criticalSections === 0 && progressPercentage >= 50 && (
                    <div className="text-center py-12">
                      <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                      <p className="text-xl font-medium text-green-800">¡Todo en orden!</p>
                      <p className="text-gray-600 mt-2">No hay alertas activas en este momento</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
