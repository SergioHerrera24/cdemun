import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { SuperDashboard } from '@/sections/super/SuperDashboard';
import { AdminDashboard } from '@/sections/admin/AdminDashboard';
import { AnalystDashboard } from '@/sections/analyst/AnalystDashboard';
import { MarketingDashboard } from '@/sections/marketing/MarketingDashboard';
import { BrigadistaDashboard } from '@/sections/brigadista/BrigadistaDashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Lock, 
  Eye, 
  EyeOff,
  AlertCircle,
  CheckCircle,
  Users,
  TrendingUp,
  Shield,
  Vote,
  Target,
  BarChart3,
  Brain,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

// Componente de Login
function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [, setSecretKeySequence] = useState<string[]>([]);
  const [showSuperLogin, setShowSuperLogin] = useState(false);
  const { login } = useAuthStore();

  // Secuencia secreta: "prep" (teclas consecutivas)
  const SECRET_SEQUENCE = ['p', 'r', 'e', 'p'];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Detectar secuencia secreta
      const key = e.key.toLowerCase();
      
      if (SECRET_SEQUENCE.includes(key)) {
        setSecretKeySequence(prev => {
          const newSequence = [...prev, key];
          // Mantener solo los últimos 4 caracteres
          if (newSequence.length > 4) {
            newSequence.shift();
          }
          // Verificar si la secuencia coincide
          if (newSequence.join('') === SECRET_SEQUENCE.join('')) {
            setShowSuperLogin(true);
            return [];
          }
          return newSequence;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const success = await login(email, password);
    if (!success) {
      setError('Credenciales incorrectas. Intente nuevamente.');
    }
    setIsLoading(false);
  };

  // Credenciales de demo (SIN Super Usuario visible)
  const demoCredentials = [
    { role: 'Admin', email: 'admin@partido.mx', password: 'admin123', icon: Target, color: 'blue' },
    { role: 'Analista', email: 'analista@partido.mx', password: 'analista123', icon: BarChart3, color: 'indigo' },
    { role: 'Marketing', email: 'marketing@partido.mx', password: 'marketing123', icon: Brain, color: 'pink' },
    { role: 'Brigadista', email: 'brigadista@partido.mx', password: 'brigadista123', icon: User, color: 'green' },
  ];

  const fillCredentials = (cred: typeof demoCredentials[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8">
        {/* Panel izquierdo - Información */}
        <div className="text-white space-y-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl">
              <Vote className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Sistema Electoral PREP</h1>
              <p className="text-gray-400">Gestión Integral de Campañas</p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold leading-tight">
              Plataforma de <span className="text-purple-400">Inteligencia Electoral</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Sistema multi-tenant con procesamiento de datos PREP en tiempo real, 
              análisis de sentimiento con IA y gestión completa de campañas políticas.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="bg-purple-500/20 p-2 rounded-lg">
                <BarChart3 className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="font-medium">Análisis PREP</p>
                <p className="text-sm text-gray-400">Datos oficiales en tiempo real</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-pink-500/20 p-2 rounded-lg">
                <Brain className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <p className="font-medium">IA Integrada</p>
                <p className="text-sm text-gray-400">Análisis de sentimiento</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-blue-500/20 p-2 rounded-lg">
                <Users className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="font-medium">Multi-nivel</p>
                <p className="text-sm text-gray-400">4 roles jerárquicos</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-green-500/20 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="font-medium">Proyecciones</p>
                <p className="text-sm text-gray-400">Cálculo de votos necesarios</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-8 pt-4">
            <div>
              <p className="text-3xl font-bold text-purple-400">50+</p>
              <p className="text-sm text-gray-400">Secciones</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-pink-400">4</p>
              <p className="text-sm text-gray-400">Roles</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-blue-400">100%</p>
              <p className="text-sm text-gray-400">Tiempo real</p>
            </div>
          </div>
        </div>

        {/* Panel derecho - Login */}
        <div className="space-y-4">
          <Card className="border-0 shadow-2xl">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
              <CardDescription>
                Seleccione su rol o ingrese sus credenciales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Credenciales rápidas */}
              <div className="space-y-2">
                <Label className="text-xs text-gray-500 uppercase">Acceso rápido (Demo)</Label>
                <div className="grid grid-cols-1 gap-2">
                  {demoCredentials.map((cred) => (
                    <button
                      key={cred.email}
                      onClick={() => fillCredentials(cred)}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left',
                        email === cred.email 
                          ? `border-${cred.color}-500 bg-${cred.color}-50` 
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div className={cn(`p-2 rounded-lg bg-${cred.color}-100`)}>
                        <cred.icon className={cn(`w-4 h-4 text-${cred.color}-600`)} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{cred.role}</p>
                        <p className="text-xs text-gray-500">{cred.email}</p>
                      </div>
                      {email === cred.email && <CheckCircle className={cn(`w-4 h-4 text-${cred.color}-600`)} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">O ingrese manualmente</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="usuario@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Iniciando sesión...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      Iniciar Sesión
                    </span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-gray-500">
            Sistema de demostración • v1.0.0
          </p>
        </div>
      </div>

      {/* Diálogo de acceso Super Usuario (OCULTO) */}
      <Dialog open={showSuperLogin} onOpenChange={setShowSuperLogin}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="bg-purple-100 p-4 rounded-full">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            <DialogTitle className="text-center">Acceso Super Usuario</DialogTitle>
            <DialogDescription className="text-center">
              Este acceso es exclusivo. Ingrese sus credenciales de administrador global.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="super-email">Correo electrónico</Label>
              <Input
                id="super-email"
                type="email"
                placeholder="super@prep.mx"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="super-password">Contraseña</Label>
              <div className="relative">
                <Input
                  id="super-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
            <div className="flex gap-3">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => {
                  setShowSuperLogin(false);
                  setEmail('');
                  setPassword('');
                  setError('');
                }}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-purple-600 hover:bg-purple-700"
              >
                <Shield className="w-4 h-4 mr-2" />
                Acceder
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente principal
function App() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Renderizar dashboard según el rol
  switch (user?.role) {
    case 'super':
      return <SuperDashboard />;
    case 'admin':
      return <AdminDashboard />;
    case 'analyst':
      return <AnalystDashboard />;
    case 'marketing':
      return <MarketingDashboard />;
    case 'brigadista':
      return <BrigadistaDashboard />;
    default:
      return <LoginPage />;
  }
}

export default App;
