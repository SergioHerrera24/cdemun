import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types';

// Estado de un usuario en el sistema
export interface UserSession {
  userId: string;
  userName: string;
  email: string;
  role: UserRole;
  workspaceId?: string;
  isOnline: boolean;
  lastActivity: Date;
  currentPage?: string;
  actionsToday: number;
  totalActions: number;
  ipAddress?: string;
  userAgent?: string;
}

// Métricas de un dashboard
export interface DashboardMetrics {
  role: UserRole;
  title: string;
  activeUsers: number;
  totalActions: number;
  lastActivity: Date;
  topActions: { action: string; count: number }[];
}

// Evento de actividad
export interface ActivityEvent {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  details: string;
  timestamp: Date;
  page?: string;
}

interface MonitorState {
  // Sesiones activas
  sessions: UserSession[];
  // Eventos de actividad (últimos 100)
  events: ActivityEvent[];
  // Métricas por dashboard
  dashboardMetrics: Record<UserRole, DashboardMetrics>;
  
  // Acciones
  registerSession: (user: User) => void;
  unregisterSession: (userId: string) => void;
  updateActivity: (userId: string, action: string, details?: string, page?: string) => void;
  setUserOnline: (userId: string, isOnline: boolean) => void;
  setCurrentPage: (userId: string, page: string) => void;
  
  // Consultas
  getOnlineUsers: () => UserSession[];
  getUsersByRole: (role: UserRole) => UserSession[];
  getRecentEvents: (limit?: number) => ActivityEvent[];
  getEventsByUser: (userId: string) => ActivityEvent[];
  getEventsByRole: (role: UserRole) => ActivityEvent[];
  getDashboardMetrics: (role: UserRole) => DashboardMetrics;
  getTotalOnlineUsers: () => number;
  getTotalActionsToday: () => number;
}

// Inicializar métricas de dashboards
const initialMetrics: Record<UserRole, DashboardMetrics> = {
  super: {
    role: 'super',
    title: 'Super Administrador',
    activeUsers: 0,
    totalActions: 0,
    lastActivity: new Date(),
    topActions: [],
  },
  admin: {
    role: 'admin',
    title: 'Administrador',
    activeUsers: 0,
    totalActions: 0,
    lastActivity: new Date(),
    topActions: [],
  },
  analyst: {
    role: 'analyst',
    title: 'Analista',
    activeUsers: 0,
    totalActions: 0,
    lastActivity: new Date(),
    topActions: [],
  },
  marketing: {
    role: 'marketing',
    title: 'Marketing',
    activeUsers: 0,
    totalActions: 0,
    lastActivity: new Date(),
    topActions: [],
  },
  brigadista: {
    role: 'brigadista',
    title: 'Brigadista',
    activeUsers: 0,
    totalActions: 0,
    lastActivity: new Date(),
    topActions: [],
  },
};

export const useMonitorStore = create<MonitorState>()(
  persist(
    (set, get) => ({
      sessions: [],
      events: [],
      dashboardMetrics: { ...initialMetrics },

      registerSession: (user) => {
        const existingSession = get().sessions.find(s => s.userId === user.id);
        
        if (existingSession) {
          // Actualizar sesión existente
          set((state) => ({
            sessions: state.sessions.map(s =>
              s.userId === user.id
                ? { ...s, isOnline: true, lastActivity: new Date() }
                : s
            ),
          }));
        } else {
          // Crear nueva sesión
          const newSession: UserSession = {
            userId: user.id,
            userName: user.name,
            email: user.email,
            role: user.role,
            workspaceId: user.workspaceId,
            isOnline: true,
            lastActivity: new Date(),
            actionsToday: 0,
            totalActions: 0,
            userAgent: navigator.userAgent,
          };

          set((state) => ({
            sessions: [...state.sessions, newSession],
          }));
        }

        // Actualizar métricas del dashboard
        set((state) => ({
          dashboardMetrics: {
            ...state.dashboardMetrics,
            [user.role]: {
              ...state.dashboardMetrics[user.role],
              activeUsers: state.sessions.filter(s => s.role === user.role && s.isOnline).length + (existingSession ? 0 : 1),
            },
          },
        }));
      },

      unregisterSession: (userId) => {
        set((state) => ({
          sessions: state.sessions.map(s =>
            s.userId === userId ? { ...s, isOnline: false } : s
          ),
        }));
      },

      updateActivity: (userId, action, details = '', page) => {
        const session = get().sessions.find(s => s.userId === userId);
        if (!session) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Crear evento
        const newEvent: ActivityEvent = {
          id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          userId,
          userName: session.userName,
          role: session.role,
          action,
          details,
          timestamp: new Date(),
          page,
        };

        set((state) => {
          // Actualizar sesión
          const updatedSessions = state.sessions.map(s => {
            if (s.userId === userId) {
              const isToday = s.lastActivity >= today;
              return {
                ...s,
                lastActivity: new Date(),
                actionsToday: isToday ? s.actionsToday + 1 : 1,
                totalActions: s.totalActions + 1,
              };
            }
            return s;
          });

          // Actualizar métricas del dashboard
          const roleMetrics = state.dashboardMetrics[session.role];
          const updatedTopActions = [...roleMetrics.topActions];
          const existingAction = updatedTopActions.find(a => a.action === action);
          if (existingAction) {
            existingAction.count++;
          } else {
            updatedTopActions.push({ action, count: 1 });
          }
          updatedTopActions.sort((a, b) => b.count - a.count);

          return {
            sessions: updatedSessions,
            events: [newEvent, ...state.events].slice(0, 100),
            dashboardMetrics: {
              ...state.dashboardMetrics,
              [session.role]: {
                ...roleMetrics,
                totalActions: roleMetrics.totalActions + 1,
                lastActivity: new Date(),
                topActions: updatedTopActions.slice(0, 5),
              },
            },
          };
        });
      },

      setUserOnline: (userId, isOnline) => {
        set((state) => ({
          sessions: state.sessions.map(s =>
            s.userId === userId ? { ...s, isOnline } : s
          ),
        }));
      },

      setCurrentPage: (userId, page) => {
        set((state) => ({
          sessions: state.sessions.map(s =>
            s.userId === userId ? { ...s, currentPage: page } : s
          ),
        }));
      },

      getOnlineUsers: () => {
        return get().sessions.filter(s => s.isOnline);
      },

      getUsersByRole: (role) => {
        return get().sessions.filter(s => s.role === role);
      },

      getRecentEvents: (limit = 20) => {
        return get().events.slice(0, limit);
      },

      getEventsByUser: (userId) => {
        return get().events.filter(e => e.userId === userId);
      },

      getEventsByRole: (role) => {
        return get().events.filter(e => e.role === role);
      },

      getDashboardMetrics: (role) => {
        return get().dashboardMetrics[role];
      },

      getTotalOnlineUsers: () => {
        return get().sessions.filter(s => s.isOnline).length;
      },

      getTotalActionsToday: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return get().sessions
          .filter(s => s.lastActivity >= today)
          .reduce((acc, s) => acc + s.actionsToday, 0);
      },
    }),
    {
      name: 'monitor-storage',
      partialize: (state) => ({
        events: state.events.slice(0, 50),
        dashboardMetrics: state.dashboardMetrics,
      }),
    }
  )
);

// Hook para rastrear actividad del usuario actual
export function useActivityTracker() {
  const { user } = useAuthStore.getState();
  const { registerSession, updateActivity, setCurrentPage } = useMonitorStore.getState();

  // Registrar sesión al iniciar
  if (user) {
    registerSession(user);
  }

  return {
    trackAction: (action: string, details?: string) => {
      if (user) {
        updateActivity(user.id, action, details);
      }
    },
    trackPageView: (page: string) => {
      if (user) {
        setCurrentPage(user.id, page);
        updateActivity(user.id, 'view_page', `Vista: ${page}`, page);
      }
    },
  };
}

// Importar authStore para el hook
import { useAuthStore } from './authStore';
