import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/ui-custom/StatCard';
import { ActivityFeed } from '@/components/ui-custom/ActivityFeed';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { usePrepStore } from '@/stores/prepStore';
import { useMonitorStore } from '@/stores/monitorStore';
import { parsePrepCSV } from '@/utils/prepParser';
import type { UserRole } from '@/types';
import { 
  Building2, 
  FileSpreadsheet, 
  TrendingUp, 
  Download,
  Upload,
  CheckCircle,
  Search,
  MoreHorizontal,
  CreditCard,
  MapPin,
  Vote,
  Trash2,
  AlertCircle,
  Users,
  Eye,
  BarChart3,
  Target,
  Brain,
  User,
  FileDown,
  Edit2,
  UserPlus,
  Activity,
  Clock,
  Globe,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Componente de monitoreo de dashboard en tiempo real
function DashboardMonitor({ role, title, icon: Icon, color }: { 
  role: UserRole; 
  title: string; 
  icon: React.ElementType;
  color: string;
}) {
  const { getUsersByRole, getDashboardMetrics, getRecentEvents } = useMonitorStore();
  const [metrics, setMetrics] = useState(getDashboardMetrics(role));
  const [users, setUsers] = useState(getUsersByRole(role));
  const [events, setEvents] = useState(getRecentEvents(5).filter(e => e.role === role));

  // Actualizar datos cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(getDashboardMetrics(role));
      setUsers(getUsersByRole(role));
      setEvents(getRecentEvents(5).filter(e => e.role === role));
    }, 5000);

    return () => clearInterval(interval);
  }, [role, getDashboardMetrics, getUsersByRole, getRecentEvents]);

  const onlineUsers = users.filter(u => u.isOnline);
  const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
    indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600', border: 'border-indigo-200' },
    pink: { bg: 'bg-pink-100', text: 'text-pink-600', border: 'border-pink-200' },
    green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200' },
  };
  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <Card className={cn("overflow-hidden border-2", colors.border)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("p-3 rounded-lg", colors.bg)}>
              <Icon className={cn("w-5 h-5", colors.text)} />
            </div>
            <div>
              <h3 className="font-bold">{title}</h3>
              <p className="text-xs text-gray-500">Rol: {role}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={cn(
              'w-2 h-2 rounded-full',
              onlineUsers.length > 0 ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
            )} />
            <span className="text-xs text-gray-500">
              {onlineUsers.length} en línea
            </span>
          </div>
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="text-center p-2 bg-gray-50 rounded">
            <p className="text-xs text-gray-500">Acciones hoy</p>
            <p className="text-lg font-bold">{metrics.totalActions}</p>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded">
            <p className="text-xs text-gray-500">Usuarios totales</p>
            <p className="text-lg font-bold">{users.length}</p>
          </div>
        </div>

        {/* Usuarios en línea */}
        {onlineUsers.length > 0 && (
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Usuarios activos:</p>
            <div className="space-y-1">
              {onlineUsers.slice(0, 3).map(user => (
                <div key={user.userId} className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="truncate">{user.userName}</span>
                  <span className="text-xs text-gray-400">
                    {user.currentPage || 'Dashboard'}
                  </span>
                </div>
              ))}
              {onlineUsers.length > 3 && (
                <p className="text-xs text-gray-400">
                  y {onlineUsers.length - 3} más...
                </p>
              )}
            </div>
          </div>
        )}

        {/* Últimas acciones */}
        {events.length > 0 && (
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2">Últimas acciones:</p>
            <div className="space-y-1">
              {events.slice(0, 3).map(event => (
                <div key={event.id} className="flex items-center gap-2 text-xs">
                  <Activity className="w-3 h-3 text-gray-400" />
                  <span className="truncate">{event.action}</span>
                  <span className="text-gray-400">
                    {format(new Date(event.timestamp), 'HH:mm')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 pt-3 border-t">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Última actividad:</span>
            <span>{format(new Date(metrics.lastActivity), 'HH:mm:ss')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Formulario para crear/editar usuario
function UserForm({ 
  user, 
  onSave, 
  onCancel 
}: { 
  user?: { id?: string; name: string; email: string; role: UserRole; workspaceId?: string; assignedSections?: number[] }; 
  onSave: (data: any) => void; 
  onCancel: () => void;
}) {
  const { workspaces } = useDataStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'brigadista' as UserRole,
    workspaceId: user?.workspaceId || '',
    assignedSections: user?.assignedSections?.join(', ') || '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      assignedSections: formData.assignedSections
        .split(',')
        .map(s => parseInt(s.trim()))
        .filter(s => !isNaN(s)),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre Completo *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ej. Juan Pérez"
          required
        />
      </div>

      <div>
        <Label htmlFor="email">Correo Electrónico *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="usuario@ejemplo.com"
          required
        />
      </div>

      {!user?.id && (
        <div>
          <Label htmlFor="password">Contraseña *</Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            required={!user?.id}
          />
        </div>
      )}

      <div>
        <Label htmlFor="role">Rol *</Label>
        <Select
          value={formData.role}
          onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione un rol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Administrador</SelectItem>
            <SelectItem value="analyst">Analista</SelectItem>
            <SelectItem value="marketing">Marketing</SelectItem>
            <SelectItem value="brigadista">Brigadista</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="workspace">Workspace</Label>
        <Select
          value={formData.workspaceId}
          onValueChange={(value) => setFormData({ ...formData, workspaceId: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione un workspace" />
          </SelectTrigger>
          <SelectContent>
            {workspaces.map(ws => (
              <SelectItem key={ws.id} value={ws.id}>{ws.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {(formData.role === 'analyst' || formData.role === 'brigadista') && (
        <div>
          <Label htmlFor="sections">Secciones Asignadas (separadas por coma)</Label>
          <Input
            id="sections"
            value={formData.assignedSections}
            onChange={(e) => setFormData({ ...formData, assignedSections: e.target.value })}
            placeholder="Ej. 101, 102, 103"
          />
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
          {user?.id ? 'Guardar Cambios' : 'Crear Usuario'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SuperDashboard() {
  const { user, allUsers, createUser, updateUser, deleteUser } = useAuthStore();
  const { workspaces, activityLogs, addActivityLog } = useDataStore();
  const { 
    archivoCargado, 
    fechaCarga, 
    resumen, 
    municipios, 
    partidos,
    casillas,
    setPrepData, 
    clearPrepData,
    getCasillasByMunicipio,
    getCasillasBySeccion,
  } = usePrepStore();
  const { 
    getOnlineUsers, 
    getTotalOnlineUsers, 
    getTotalActionsToday,
    getRecentEvents,
    registerSession,
  } = useMonitorStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedMunicipioForExport, setSelectedMunicipioForExport] = useState<string>('');
  const [selectedSeccionForExport, setSelectedSeccionForExport] = useState<string>('');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showMonitorDialog, setShowMonitorDialog] = useState(false);
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<typeof allUsers[0] | undefined>(undefined);
  const [liveStats, setLiveStats] = useState({
    onlineUsers: getTotalOnlineUsers(),
    actionsToday: getTotalActionsToday(),
    recentEvents: getRecentEvents(10),
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Registrar sesión del super admin y actualizar stats en tiempo real
  useEffect(() => {
    if (user) {
      registerSession(user);
    }

    const interval = setInterval(() => {
      setLiveStats({
        onlineUsers: getTotalOnlineUsers(),
        actionsToday: getTotalActionsToday(),
        recentEvents: getRecentEvents(10),
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [user, registerSession, getTotalOnlineUsers, getTotalActionsToday, getRecentEvents]);

  // Filtrar workspaces
  const filteredWorkspaces = workspaces.filter(w => 
    w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filtrar usuarios
  const filteredUsers = allUsers.filter(u => 
    u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    try {
      const text = await file.text();
      const data = parsePrepCSV(text);
      
      setPrepData(data);
      setUploadSuccess(true);
      
      addActivityLog({
        id: Date.now().toString(),
        userId: user?.id || '',
        userName: user?.name || 'Super Usuario',
        action: 'Carga de archivo PREP',
        details: `Archivo ${file.name} procesado: ${data.casillas.length} casillas, ${data.municipios.length} municipios`,
        timestamp: new Date(),
      });

      setTimeout(() => {
        setShowUploadDialog(false);
        setUploadSuccess(false);
      }, 2000);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Error al procesar el archivo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearData = () => {
    clearPrepData();
    addActivityLog({
      id: Date.now().toString(),
      userId: user?.id || '',
      userName: user?.name || 'Super Usuario',
      action: 'Eliminación de datos PREP',
      details: 'Se eliminaron todos los datos del PREP cargados',
      timestamp: new Date(),
    });
  };

  const handleCreateUser = (formData: any) => {
    const newUser = createUser({
      name: formData.name,
      email: formData.email,
      role: formData.role,
      workspaceId: formData.workspaceId,
      assignedSections: formData.assignedSections,
      password: formData.password,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.email}`,
    });

    if (newUser) {
      toast.success('Usuario creado exitosamente');
      addActivityLog({
        id: Date.now().toString(),
        userId: user?.id || '',
        userName: user?.name || 'Super Usuario',
        action: 'Creación de usuario',
        details: `Creado usuario ${newUser.name} (${newUser.role})`,
        timestamp: new Date(),
      });
      setShowUserDialog(false);
    } else {
      toast.error('Error al crear usuario', {
        description: 'El correo electrónico ya está registrado.',
      });
    }
  };

  const handleUpdateUser = (formData: any) => {
    if (editingUser) {
      updateUser(editingUser.id, {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        workspaceId: formData.workspaceId,
        assignedSections: formData.assignedSections,
      });
      toast.success('Usuario actualizado exitosamente');
      setShowUserDialog(false);
      setEditingUser(undefined);
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (confirm(`¿Está seguro de eliminar al usuario ${userName}?`)) {
      deleteUser(userId);
      toast.success('Usuario eliminado exitosamente');
      addActivityLog({
        id: Date.now().toString(),
        userId: user?.id || '',
        userName: user?.name || 'Super Usuario',
        action: 'Eliminación de usuario',
        details: `Eliminado usuario ${userName}`,
        timestamp: new Date(),
      });
    }
  };

  // Función para exportar INEs
  const exportINEs = (type: 'all' | 'municipio' | 'seccion' | 'casilla', id?: string) => {
    let dataToExport: typeof casillas = [];
    let filename = 'INES_';

    switch (type) {
      case 'all':
        dataToExport = casillas;
        filename += 'TODOS';
        break;
      case 'municipio':
        if (id) {
          dataToExport = getCasillasByMunicipio(id);
          const municipio = municipios.find(m => m.id === id);
          filename += `MUN_${municipio?.nombre?.replace(/\s+/g, '_') || id}`;
        }
        break;
      case 'seccion':
        if (id) {
          const seccionNum = parseInt(id);
          dataToExport = getCasillasBySeccion(seccionNum);
          filename += `SEC_${id}`;
        }
        break;
      case 'casilla':
        if (id) {
          dataToExport = casillas.filter(c => c.claveCasilla === id);
          filename += `CAS_${id}`;
        }
        break;
    }

    if (dataToExport.length === 0) {
      toast.error('No hay datos para exportar');
      return;
    }

    const headers = [
      'Clave Casilla', 'Clave Acta', 'Entidad', 'Municipio', 'Sección',
      'Tipo Casilla', 'Lista Nominal', 'Total Votos',
      'PAN', 'PRI', 'PVEM', 'PT', 'MC', 'MORENA',
      'CAND_IND_1', 'CAND_IND_2', 'C_PVEM_PT_MORENA',
      'NO_REGISTRADAS', 'NULOS', 'Contabilizada'
    ];

    const rows = dataToExport.map(c => [
      c.claveCasilla, c.claveActa, c.entidad, c.municipio, c.seccion,
      c.tipoCasilla, c.listaNominal, c.totalVotosAsentado,
      c.votos.PAN, c.votos.PRI, c.votos.PVEM, c.votos.PT, c.votos.MC, c.votos.MOR,
      c.votos.CAND_IND_1, c.votos.CAND_IND_2, c.votos.C_PVEM_MOR,
      c.votos.NO_REGISTRADAS, c.votos.NULOS,
      c.contabilizada ? 'Sí' : 'No'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Exportación completada', {
      description: `Se exportaron ${dataToExport.length} registros.`,
    });

    addActivityLog({
      id: Date.now().toString(),
      userId: user?.id || '',
      userName: user?.name || 'Super Usuario',
      action: 'Exportación de INEs',
      details: `Exportados ${dataToExport.length} registros de tipo ${type}`,
      timestamp: new Date(),
    });
  };

  const getSeccionesByMunicipio = (municipioId: string) => {
    const casillasMun = getCasillasByMunicipio(municipioId);
    const secciones = new Set(casillasMun.map(c => c.seccion));
    return Array.from(secciones).sort((a, b) => a - b);
  };

  const getPartidoColor = (partidoId: string) => {
    const partido = partidos.find(p => p.id === partidoId);
    return partido?.color || '#6b7280';
  };

  const getPartidoNombre = (partidoId: string) => {
    const partido = partidos.find(p => p.id === partidoId);
    return partido?.nombre || partidoId;
  };

  const getRoleBadgeColor = (role: UserRole) => {
    const colors: Record<UserRole, string> = {
      super: 'bg-purple-100 text-purple-800',
      admin: 'bg-blue-100 text-blue-800',
      analyst: 'bg-indigo-100 text-indigo-800',
      marketing: 'bg-pink-100 text-pink-800',
      brigadista: 'bg-green-100 text-green-800',
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  const getRoleLabel = (role: UserRole) => {
    const labels: Record<UserRole, string> = {
      super: 'Super Admin',
      admin: 'Administrador',
      analyst: 'Analista',
      marketing: 'Marketing',
      brigadista: 'Brigadista',
    };
    return labels[role] || role;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div className="bg-purple-600 p-2 rounded-lg">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Panel de Super Administrador</h1>
                <p className="text-sm text-gray-500">Gestión Global del Sistema PREP</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Stats en vivo */}
              <div className="flex items-center gap-4 mr-4">
                <div className="flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full">
                  <Globe className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">
                    {liveStats.onlineUsers} en línea
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">
                    {liveStats.actionsToday} acciones hoy
                  </span>
                </div>
              </div>

              {archivoCargado && (
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  PREP Cargado
                </Badge>
              )}
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowMonitorDialog(true)}
              >
                <Eye className="w-4 h-4 mr-2" />
                Monitorear
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowExportDialog(true)}
                disabled={!archivoCargado}
              >
                <FileDown className="w-4 h-4 mr-2" />
                Exportar INEs
              </Button>
              
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-gray-500">Super Usuario</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Estado del PREP */}
        <Card className={cn(
          "mb-8 border-l-4",
          archivoCargado ? "border-l-green-500" : "border-l-yellow-500"
        )}>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-3 rounded-lg",
                  archivoCargado ? "bg-green-100" : "bg-yellow-100"
                )}>
                  <FileSpreadsheet className={cn(
                    "w-8 h-8",
                    archivoCargado ? "text-green-600" : "text-yellow-600"
                  )} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">
                    {archivoCargado ? 'Archivo PREP Cargado' : 'Sin Archivo PREP'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {archivoCargado 
                      ? `Cargado el ${fechaCarga ? format(fechaCarga, 'dd/MM/yyyy HH:mm', { locale: es }) : 'N/A'}`
                      : 'Cargue el archivo PREP para habilitar las funcionalidades del sistema'
                    }
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-purple-600 hover:bg-purple-700">
                      <Upload className="w-4 h-4 mr-2" />
                      {archivoCargado ? 'Actualizar PREP' : 'Cargar PREP'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Cargar Archivo PREP Maestro</DialogTitle>
                      <DialogDescription>
                        Suba el archivo CSV con los datos oficiales del PREP.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div 
                        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <FileSpreadsheet className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <p className="text-sm text-gray-600 mb-2">
                          {isUploading ? 'Procesando...' : 'Haga clic para seleccionar el archivo'}
                        </p>
                        <p className="text-xs text-gray-400">
                          Formato: CSV del PREP (ej. VER_AYUN_2025.csv)
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".csv"
                          className="hidden"
                          onChange={handleFileSelect}
                          disabled={isUploading}
                        />
                      </div>
                      
                      {uploadError && (
                        <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          {uploadError}
                        </div>
                      )}
                      
                      {uploadSuccess && (
                        <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4" />
                          Archivo procesado correctamente
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                {archivoCargado && (
                  <Button variant="outline" onClick={handleClearData}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Eliminar
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Estadísticas del PREP */}
        {archivoCargado && resumen && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Casillas"
              value={resumen.totalCasillas.toLocaleString()}
              description="Casillas contabilizadas"
              icon={<Vote className="w-5 h-5" />}
              color="blue"
            />
            <StatCard
              title="Municipios"
              value={resumen.totalMunicipios.toLocaleString()}
              description="En el estado"
              icon={<MapPin className="w-5 h-5" />}
              color="green"
            />
            <StatCard
              title="Lista Nominal"
              value={resumen.totalListaNominal.toLocaleString()}
              description="Votantes registrados"
              icon={<Users className="w-5 h-5" />}
              color="purple"
            />
            <StatCard
              title="Participación"
              value={`${resumen.participacion.toFixed(2)}%`}
              description="Del padrón electoral"
              icon={<TrendingUp className="w-5 h-5" />}
              color="yellow"
            />
          </div>
        )}

        {/* Tabs principales */}
        <Tabs defaultValue="workspaces" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
            <TabsTrigger value="users">Usuarios</TabsTrigger>
            <TabsTrigger value="municipios">Municipios PREP</TabsTrigger>
            <TabsTrigger value="activity">Actividad</TabsTrigger>
          </TabsList>

          <TabsContent value="workspaces" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Gestión de Workspaces</CardTitle>
                    <CardDescription>Administre todos los espacios de trabajo activos</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Buscar workspace..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Workspace</TableHead>
                      <TableHead>Partido</TableHead>
                      <TableHead>Municipio</TableHead>
                      <TableHead>Miembros</TableHead>
                      <TableHead>Licencia</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWorkspaces.map((workspace) => (
                      <TableRow key={workspace.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{workspace.name}</p>
                            <p className="text-xs text-gray-500">{workspace.id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: workspace.partyId ? getPartidoColor(workspace.partyId) : '#ccc' }}
                            />
                            <span className="text-sm">
                              {workspace.partyId ? getPartidoNombre(workspace.partyId) : 'No configurado'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {workspace.municipalityId 
                            ? municipios.find(m => m.id === workspace.municipalityId)?.nombre || 'N/A'
                            : 'No configurado'
                          }
                        </TableCell>
                        <TableCell>{workspace.memberCount}</TableCell>
                        <TableCell>
                          <Badge variant={workspace.licenseType === 'vitalicia' ? 'default' : 'secondary'}>
                            <CreditCard className="w-3 h-3 mr-1" />
                            {workspace.licenseType === 'vitalicia' ? 'Vitalicia' : 'Temporal'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={workspace.isActive ? 'default' : 'destructive'}>
                            {workspace.isActive ? 'Activo' : 'Inactivo'}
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
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem>Ver detalles</DropdownMenuItem>
                              <DropdownMenuItem>Editar workspace</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => {
                                if (workspace.municipalityId) {
                                  exportINEs('municipio', workspace.municipalityId);
                                }
                              }}>
                                <Download className="w-4 h-4 mr-2" />
                                Exportar INEs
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

          {/* Tab de Usuarios */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Gestión de Usuarios</CardTitle>
                    <CardDescription>Cree y administre usuarios del sistema</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Buscar usuario..."
                        value={userSearchTerm}
                        onChange={(e) => setUserSearchTerm(e.target.value)}
                        className="pl-9 w-64"
                      />
                    </div>
                    <Button 
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => {
                        setEditingUser(undefined);
                        setShowUserDialog(true);
                      }}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Nuevo Usuario
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Workspace</TableHead>
                      <TableHead>Secciones</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img 
                              src={u.avatar} 
                              alt={u.name} 
                              className="w-8 h-8 rounded-full"
                            />
                            <div>
                              <p className="font-medium">{u.name}</p>
                              <p className="text-xs text-gray-500">{u.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoleBadgeColor(u.role)}>
                            {getRoleLabel(u.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {u.workspaceId 
                            ? workspaces.find(w => w.id === u.workspaceId)?.name || 'N/A'
                            : '-'
                          }
                        </TableCell>
                        <TableCell>
                          {u.assignedSections && u.assignedSections.length > 0 
                            ? u.assignedSections.join(', ')
                            : '-'
                          }
                        </TableCell>
                        <TableCell>
                          {getOnlineUsers().some(ou => ou.userId === u.id) ? (
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                              <span className="text-sm text-green-600">En línea</span>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">Desconectado</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => {
                                setEditingUser(u);
                                setShowUserDialog(true);
                              }}>
                                <Edit2 className="w-4 h-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteUser(u.id, u.name)}
                              >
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

          <TabsContent value="municipios" className="space-y-6">
            {archivoCargado ? (
              <Card>
                <CardHeader>
                  <CardTitle>Municipios del PREP</CardTitle>
                  <CardDescription>Datos por municipio del archivo PREP cargado</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Municipio</TableHead>
                        <TableHead>Secciones</TableHead>
                        <TableHead>Casillas</TableHead>
                        <TableHead>Lista Nominal</TableHead>
                        <TableHead>Votación</TableHead>
                        <TableHead>Participación</TableHead>
                        <TableHead>Ganador</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {municipios.map((mun) => {
                        const ganador = usePrepStore.getState().getGanadorByMunicipio(mun.id);
                        return (
                          <TableRow key={mun.id}>
                            <TableCell className="font-medium">{mun.nombre}</TableCell>
                            <TableCell>{typeof mun.secciones === 'number' ? mun.secciones : 'N/A'}</TableCell>
                            <TableCell>{mun.casillas}</TableCell>
                            <TableCell>{mun.listaNominal.toLocaleString()}</TableCell>
                            <TableCell>{mun.votosTotales.toLocaleString()}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-blue-500 rounded-full"
                                    style={{ width: `${Math.min(mun.participacion, 100)}%` }}
                                  />
                                </div>
                                <span className="text-xs">{mun.participacion.toFixed(1)}%</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {ganador && (
                                <div className="flex items-center gap-2">
                                  <div 
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: getPartidoColor(ganador.partido) }}
                                  />
                                  <span className="text-sm font-medium">
                                    {getPartidoNombre(ganador.partido)}
                                  </span>
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <Download className="w-4 h-4 mr-2" />
                                    Exportar
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => exportINEs('municipio', mun.id)}>
                                    Todo el municipio
                                  </DropdownMenuItem>
                                  <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>Por sección</DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent>
                                      {getSeccionesByMunicipio(mun.id).map(seccion => (
                                        <DropdownMenuItem 
                                          key={seccion}
                                          onClick={() => exportINEs('seccion', seccion.toString())}
                                        >
                                          Sección {seccion}
                                        </DropdownMenuItem>
                                      ))}
                                    </DropdownMenuSubContent>
                                  </DropdownMenuSub>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileSpreadsheet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-lg text-gray-500">No hay datos del PREP cargados</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Actividad Reciente Global</CardTitle>
                <CardDescription>Seguimiento de todas las acciones en el sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityFeed activities={activityLogs} maxItems={20} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Diálogo de exportación de INEs */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Exportar INEs</DialogTitle>
            <DialogDescription>
              Seleccione el alcance de la exportación de datos del PREP.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {!archivoCargado ? (
              <div className="p-4 bg-yellow-50 rounded-lg">
                <p className="text-sm text-yellow-800">Primero debe cargar el archivo PREP.</p>
              </div>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {
                    exportINEs('all');
                    setShowExportDialog(false);
                  }}
                >
                  <FileSpreadsheet className="w-4 h-4 mr-3" />
                  <div className="text-left">
                    <p className="font-medium">Todos los datos</p>
                    <p className="text-xs text-gray-500">{casillas.length} casillas</p>
                  </div>
                </Button>

                <div className="space-y-2">
                  <Label>Por Municipio</Label>
                  <Select 
                    value={selectedMunicipioForExport} 
                    onValueChange={(value) => {
                      setSelectedMunicipioForExport(value);
                      if (value) {
                        exportINEs('municipio', value);
                        setShowExportDialog(false);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione un municipio..." />
                    </SelectTrigger>
                    <SelectContent>
                      {municipios.map(mun => (
                        <SelectItem key={mun.id} value={mun.id}>
                          {mun.nombre} ({getCasillasByMunicipio(mun.id).length} casillas)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Por Sección</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Número de sección"
                      value={selectedSeccionForExport}
                      onChange={(e) => setSelectedSeccionForExport(e.target.value)}
                    />
                    <Button 
                      onClick={() => {
                        if (selectedSeccionForExport) {
                          exportINEs('seccion', selectedSeccionForExport);
                          setShowExportDialog(false);
                          setSelectedSeccionForExport('');
                        }
                      }}
                      disabled={!selectedSeccionForExport}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo de monitoreo en tiempo real */}
      <Dialog open={showMonitorDialog} onOpenChange={setShowMonitorDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Monitoreo de Dashboards en Tiempo Real
            </DialogTitle>
            <DialogDescription>
              Visualice la actividad de todos los dashboards. Los datos se actualizan automáticamente cada 5 segundos.
            </DialogDescription>
          </DialogHeader>
          
          {/* Stats globales */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4">
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-3xl font-bold text-purple-600">{liveStats.onlineUsers}</p>
              <p className="text-sm text-gray-500">Usuarios en línea</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-600">{liveStats.actionsToday}</p>
              <p className="text-sm text-gray-500">Acciones hoy</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">{allUsers.length}</p>
              <p className="text-sm text-gray-500">Total usuarios</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-3xl font-bold text-orange-600">{workspaces.length}</p>
              <p className="text-sm text-gray-500">Workspaces</p>
            </div>
          </div>

          {/* Dashboards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DashboardMonitor 
              role="admin" 
              title="Dashboard Admin" 
              icon={Target}
              color="blue"
            />
            <DashboardMonitor 
              role="analyst" 
              title="Dashboard Analista" 
              icon={BarChart3}
              color="indigo"
            />
            <DashboardMonitor 
              role="marketing" 
              title="Dashboard Marketing" 
              icon={Brain}
              color="pink"
            />
            <DashboardMonitor 
              role="brigadista" 
              title="Dashboard Brigadista" 
              icon={User}
              color="green"
            />
          </div>

          {/* Actividad reciente */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Actividad Reciente (Tiempo Real)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {liveStats.recentEvents.map((event) => (
                  <div 
                    key={event.id} 
                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg"
                  >
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      event.role === 'admin' && 'bg-blue-500',
                      event.role === 'analyst' && 'bg-indigo-500',
                      event.role === 'marketing' && 'bg-pink-500',
                      event.role === 'brigadista' && 'bg-green-500',
                      event.role === 'super' && 'bg-purple-500',
                    )} />
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{event.userName}</span>
                        {' '}realizó{' '}
                        <span className="font-medium">{event.action}</span>
                      </p>
                      {event.details && (
                        <p className="text-xs text-gray-500">{event.details}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      {format(new Date(event.timestamp), 'HH:mm:ss')}
                    </div>
                  </div>
                ))}
                {liveStats.recentEvents.length === 0 && (
                  <p className="text-center text-gray-500 py-4">No hay actividad reciente</p>
                )}
              </div>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>

      {/* Diálogo de crear/editar usuario */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
            </DialogTitle>
            <DialogDescription>
              {editingUser 
                ? 'Modifique los datos del usuario existente.' 
                : 'Complete los datos para crear un nuevo usuario.'}
            </DialogDescription>
          </DialogHeader>
          
          <UserForm
            user={editingUser}
            onSave={editingUser ? handleUpdateUser : handleCreateUser}
            onCancel={() => {
              setShowUserDialog(false);
              setEditingUser(undefined);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
