import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StatCard } from '@/components/ui-custom/StatCard';
import { SectionMap } from '@/components/ui-custom/SectionMap';
import { useDataStore } from '@/stores/dataStore';
import {
  Brain,
  Flame,
  MessageSquare,
  Minus,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  Lightbulb,
  Target,
  RefreshCw,
  Check,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Datos simulados de análisis de sentimiento
interface SentimentData {
  sectionId: number;
  overallSentiment: 'positive' | 'neutral' | 'negative';
  score: number;
  topProposals: string[];
  topConcerns: string[];
  keywords: string[];
}

const generateSentimentData = (sections: number[]): SentimentData[] => {
  const proposals = ['Seguridad', 'Empleo', 'Salud', 'Educación', 'Infraestructura', 'Transporte', 'Agua', 'Luz'];
  const concerns = ['Corrupción', 'Inflación', 'Delincuencia', 'Desempleo', 'Servicios', 'Impuestos'];
  const keywords = ['cambio', 'mejora', 'esperanza', 'futuro', 'progreso', 'honestidad', 'trabajo', 'unidad'];
  
  return sections.map(sectionId => {
    const sentiment = Math.random() > 0.6 ? 'positive' : Math.random() > 0.3 ? 'neutral' : 'negative';
    return {
      sectionId,
      overallSentiment: sentiment,
      score: Math.random() * 100,
      topProposals: proposals.sort(() => Math.random() - 0.5).slice(0, 3),
      topConcerns: concerns.sort(() => Math.random() - 0.5).slice(0, 2),
      keywords: keywords.sort(() => Math.random() - 0.5).slice(0, 4),
    };
  });
};

export function MarketingDashboard() {
  const { getSectionsByWorkspace, currentWorkspace, sympathizers } = useDataStore();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedSection, setSelectedSection] = useState<number | null>(null);

  // Obtener secciones del workspace
  const workspaceSections = currentWorkspace 
    ? getSectionsByWorkspace(currentWorkspace.id) 
    : [];

  // Generar datos de sentimiento
  const sentimentData = generateSentimentData(workspaceSections.map(s => s.id));

  // Estadísticas de sentimiento
  const positiveCount = sentimentData.filter(s => s.overallSentiment === 'positive').length;
  const neutralCount = sentimentData.filter(s => s.overallSentiment === 'neutral').length;
  const negativeCount = sentimentData.filter(s => s.overallSentiment === 'negative').length;
  const avgSentimentScore = sentimentData.reduce((acc, s) => acc + s.score, 0) / sentimentData.length;

  // Puntos calientes (secciones con baja simpatía)
  const hotSpots = workspaceSections
    .filter(s => s.sympathyScore < 40)
    .sort((a, b) => a.sympathyScore - b.sympathyScore)
    .slice(0, 10);

  // Contar propuestas más frecuentes
  const allProposals = sentimentData.flatMap(s => s.topProposals);
  const proposalFrequency: Record<string, number> = {};
  allProposals.forEach(p => {
    proposalFrequency[p] = (proposalFrequency[p] || 0) + 1;
  });
  const topProposals = Object.entries(proposalFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // Contar preocupaciones más frecuentes
  const allConcerns = sentimentData.flatMap(s => s.topConcerns);
  const concernFrequency: Record<string, number> = {};
  allConcerns.forEach(c => {
    concernFrequency[c] = (concernFrequency[c] || 0) + 1;
  });
  const topConcerns = Object.entries(concernFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  // Datos para gráfico de sentimiento
  const sentimentChartData = [
    { name: 'Positivo', value: positiveCount, color: '#22c55e' },
    { name: 'Neutral', value: neutralCount, color: '#6b7280' },
    { name: 'Negativo', value: negativeCount, color: '#ef4444' },
  ];

  const runAIAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 3000);
  };

  const generateSpeech = () => {
    console.log('Generando discurso...');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-2 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Marketing & IA</h1>
                <p className="text-sm text-gray-500">Análisis de Sentimiento y Estrategia</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                onClick={runAIAnalysis} 
                disabled={isAnalyzing}
                className="bg-gradient-to-r from-purple-600 to-pink-600"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Ejecutar Análisis IA
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs de Sentimiento */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Score de Sentimiento"
            value={`${avgSentimentScore.toFixed(1)}%`}
            description="Promedio general"
            trend={avgSentimentScore > 60 ? 'up' : avgSentimentScore > 40 ? 'neutral' : 'down'}
            trendValue={avgSentimentScore > 60 ? 'Positivo' : avgSentimentScore > 40 ? 'Neutral' : 'Negativo'}
            icon={<Brain className="w-5 h-5" />}
            color={avgSentimentScore > 60 ? 'green' : avgSentimentScore > 40 ? 'yellow' : 'red'}
          />
          <StatCard
            title="Sentimiento Positivo"
            value={`${((positiveCount / sentimentData.length) * 100).toFixed(0)}%`}
            description={`${positiveCount} secciones`}
            trend="up"
            trendValue="+5.2% vs semana pasada"
            icon={<ThumbsUp className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            title="Puntos Calientes"
            value={hotSpots.length}
            description="Secciones con baja simpatía"
            trend={hotSpots.length > 5 ? 'down' : 'up'}
            trendValue={hotSpots.length > 5 ? 'Atención requerida' : 'Bajo control'}
            icon={<Flame className="w-5 h-5" />}
            color={hotSpots.length > 5 ? 'red' : 'yellow'}
          />
          <StatCard
            title="Comentarios Analizados"
            value={sympathizers.length * 3 + 156}
            description="Desde el inicio de campaña"
            trend="up"
            trendValue="+23 hoy"
            icon={<MessageSquare className="w-5 h-5" />}
            color="blue"
          />
        </div>

        {/* Tabs principales */}
        <Tabs defaultValue="sentiment" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="sentiment">Sentimiento</TabsTrigger>
            <TabsTrigger value="heatmap">Mapa de Calor</TabsTrigger>
            <TabsTrigger value="proposals">Propuestas</TabsTrigger>
            <TabsTrigger value="speech">Discurso IA</TabsTrigger>
          </TabsList>

          <TabsContent value="sentiment" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Distribución de Sentimiento */}
              <Card>
                <CardHeader>
                  <CardTitle>Distribución de Sentimiento</CardTitle>
                  <CardDescription>Análisis general por sección</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={sentimentChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {sentimentChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-4">
                    {sentimentChartData.map((item) => (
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

              {/* Tendencia de Sentimiento */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Tendencia de Sentimiento</CardTitle>
                  <CardDescription>Evolución del sentimiento en el tiempo</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={sentimentData.slice(0, 15).map(s => ({
                        seccion: `Secc ${s.sectionId}`,
                        score: s.score,
                        sentiment: s.overallSentiment,
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="seccion" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar 
                          dataKey="score" 
                          fill="#8884d8"
                          name="Score"
                        >
                          {sentimentData.slice(0, 15).map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.overallSentiment === 'positive' ? '#22c55e' : 
                                    entry.overallSentiment === 'neutral' ? '#6b7280' : '#ef4444'} 
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Análisis por Sección */}
            <Card>
              <CardHeader>
                <CardTitle>Análisis Detallado por Sección</CardTitle>
                <CardDescription>Sentimiento, propuestas y preocupaciones</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sentimentData.slice(0, 9).map((data) => (
                    <div 
                      key={data.sectionId}
                      className={cn(
                        'p-4 rounded-lg border-2 cursor-pointer transition-all',
                        selectedSection === data.sectionId ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                      )}
                      onClick={() => setSelectedSection(data.sectionId)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="font-bold">Sección {data.sectionId}</span>
                        <Badge 
                          variant={data.overallSentiment === 'positive' ? 'default' : 
                                   data.overallSentiment === 'neutral' ? 'secondary' : 'destructive'}
                        >
                          {data.overallSentiment === 'positive' && <ThumbsUp className="w-3 h-3 mr-1" />}
                          {data.overallSentiment === 'negative' && <ThumbsDown className="w-3 h-3 mr-1" />}
                          {data.overallSentiment === 'neutral' && <Minus className="w-3 h-3 mr-1" />}
                          {data.overallSentiment.charAt(0).toUpperCase() + data.overallSentiment.slice(1)}
                        </Badge>
                      </div>
                      
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-500">Score:</span>
                          <span className="font-medium">{data.score.toFixed(1)}%</span>
                        </div>
                        <Progress 
                          value={data.score} 
                          className={cn(
                            'h-2',
                            data.score > 60 ? 'bg-green-100' : 
                            data.score > 40 ? 'bg-gray-100' : 'bg-red-100'
                          )}
                        />
                      </div>

                      <div className="space-y-2">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Propuestas principales:</p>
                          <div className="flex flex-wrap gap-1">
                            {data.topProposals.map((prop, i) => (
                              <span key={i} className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                {prop}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Preocupaciones:</p>
                          <div className="flex flex-wrap gap-1">
                            {data.topConcerns.map((concern, i) => (
                              <span key={i} className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">
                                {concern}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="heatmap" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Flame className="w-5 h-5 text-red-600" />
                      Mapa de Calor - Puntos Calientes
                    </CardTitle>
                    <CardDescription>
                      Secciones con menor simpatía que requieren atención prioritaria
                    </CardDescription>
                  </div>
                  <Badge variant="destructive" className="text-sm">
                    {hotSpots.length} puntos calientes identificados
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <SectionMap 
                  sections={workspaceSections} 
                  height="450px" 
                  showHeatmap={true}
                />
              </CardContent>
            </Card>

            {/* Lista de Puntos Calientes */}
            <Card className="border-red-200">
              <CardHeader className="bg-red-50">
                <CardTitle className="text-red-900 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Secciones Prioritarias
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hotSpots.map((section) => (
                    <div key={section.id} className="p-4 border border-red-200 rounded-lg bg-red-50">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-lg">Sección {section.id}</span>
                        <Badge variant="destructive">CRÍTICO</Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Score de simpatía:</span>
                          <span className="font-bold text-red-600">{section.sympathyScore.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Votantes:</span>
                          <span className="font-medium">{section.totalVoters.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Progreso:</span>
                          <span className="font-medium">
                            {((section.registeredSympathizers / section.targetSympathizers) * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <Progress 
                        value={section.sympathyScore} 
                        className="mt-3 h-2"
                      />
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full mt-3 border-red-300 text-red-700 hover:bg-red-100"
                      >
                        <Target className="w-4 h-4 mr-2" />
                        Ver Estrategia
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="proposals" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Propuestas Más Frecuentes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    Propuestas Más Frecuentes
                  </CardTitle>
                  <CardDescription>Temas que más interesan a los votantes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topProposals} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#eab308" name="Menciones" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Preocupaciones Principales */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    Preocupaciones Principales
                  </CardTitle>
                  <CardDescription>Problemas que preocupan a los votantes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topConcerns} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#ef4444" name="Menciones" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Nube de Palabras (simulada con badges) */}
            <Card>
              <CardHeader>
                <CardTitle>Palabras Clave Más Frecuentes</CardTitle>
                <CardDescription>Términos que aparecen en comentarios de votantes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3 justify-center p-6">
                  {['cambio', 'mejora', 'esperanza', 'futuro', 'progreso', 'honestidad', 'trabajo', 'unidad', 'seguridad', 'empleo', 'salud', 'educación', 'infraestructura', 'transparencia', 'compromiso'].map((word, i) => (
                    <span 
                      key={word}
                      className={cn(
                        'px-4 py-2 rounded-full font-medium',
                        i < 5 ? 'text-lg bg-purple-100 text-purple-800' :
                        i < 10 ? 'text-base bg-blue-100 text-blue-800' :
                        'text-sm bg-gray-100 text-gray-800'
                      )}
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="speech" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Generador de Discurso con IA
                </CardTitle>
                <CardDescription>
                  Genere discursos personalizados basados en el análisis de sentimiento de las secciones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Opciones de filtro */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="mb-2 block">Sección objetivo</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Todas las secciones" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas las secciones</SelectItem>
                          {workspaceSections.slice(0, 10).map(s => (
                            <SelectItem key={s.id} value={s.id.toString()}>Sección {s.id}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="mb-2 block">Tono del discurso</Label>
                      <Select defaultValue="motivacional">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="motivacional">Motivacional</SelectItem>
                          <SelectItem value="informativo">Informativo</SelectItem>
                          <SelectItem value="emotivo">Emotivo</SelectItem>
                          <SelectItem value="urgente">Urgente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="mb-2 block">Duración aproximada</Label>
                      <Select defaultValue="5">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3">3 minutos</SelectItem>
                          <SelectItem value="5">5 minutos</SelectItem>
                          <SelectItem value="10">10 minutos</SelectItem>
                          <SelectItem value="15">15 minutos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Temas a incluir */}
                  <div>
                    <Label className="mb-3 block">Temas a incluir (basado en propuestas frecuentes)</Label>
                    <div className="flex flex-wrap gap-2">
                      {topProposals.slice(0, 5).map((prop) => (
                        <Badge key={prop.name} variant="secondary" className="cursor-pointer hover:bg-purple-100">
                          <Check className="w-3 h-3 mr-1" />
                          {prop.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button 
                    onClick={generateSpeech}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600"
                    size="lg"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generar Discurso Personalizado
                  </Button>

                  {/* Vista previa del discurso */}
                  <div className="p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <div className="flex items-center gap-2 mb-4 text-gray-500">
                      <MessageSquare className="w-5 h-5" />
                      <span className="font-medium">Vista previa del discurso</span>
                    </div>
                    <p className="text-gray-400 text-center py-8">
                      El discurso generado aparecerá aquí...
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
