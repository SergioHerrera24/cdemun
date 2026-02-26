import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useEffect } from 'react';
import type { Sympathizer } from '@/types';

// Estructura de un registro pendiente de sincronización
export interface PendingRegistration {
  id: string;
  type: 'sympathizer';
  data: Omit<Sympathizer, 'id' | 'syncedAt'>;
  createdAt: Date;
  attempts: number;
  lastError?: string;
}

// Estado de conexión
export interface ConnectionState {
  isOnline: boolean;
  lastSync: Date | null;
  isSyncing: boolean;
}

interface OfflineState {
  // Registros pendientes de sincronización
  pendingRegistrations: PendingRegistration[];
  
  // Registros sincronizados (para historial offline)
  syncedRegistrations: Sympathizer[];
  
  // Estado de conexión
  connection: ConnectionState;
  
  // Acciones
  addPendingRegistration: (data: Omit<Sympathizer, 'id' | 'syncedAt'>) => string;
  removePendingRegistration: (id: string) => void;
  updatePendingRegistration: (id: string, updates: Partial<PendingRegistration>) => void;
  markAsSynced: (id: string, sympathizer: Sympathizer) => void;
  clearSyncedRegistrations: () => void;
  
  // Conexión
  setOnlineStatus: (isOnline: boolean) => void;
  setSyncing: (isSyncing: boolean) => void;
  setLastSync: (date: Date) => void;
  
  // Sincronización
  syncPendingRegistrations: () => Promise<{ success: number; failed: number }>;
  
  // Utilidades
  getTotalRegistrations: () => number;
  getPendingCount: () => number;
  getSyncedCount: () => number;
  getRegistrationsBySection: (sectionId: number) => Sympathizer[];
  getRegistrationsToday: () => Sympathizer[];
}

// Generar ID único para registros offline
const generateOfflineId = () => `OFF_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Simular sincronización con servidor (en producción sería una API real)
const syncWithServer = async (registration: PendingRegistration): Promise<Sympathizer> => {
  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  // Simular éxito (95% de probabilidad)
  if (Math.random() > 0.05) {
    const synced: Sympathizer = {
      id: `SYNC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sectionId: registration.data.sectionId,
      workspaceId: registration.data.workspaceId,
      fullName: registration.data.fullName,
      inePhoto: registration.data.inePhoto,
      phone: registration.data.phone,
      email: registration.data.email,
      votingHistory: registration.data.votingHistory,
      proposals: registration.data.proposals,
      comments: registration.data.comments,
      registeredBy: registration.data.registeredBy,
      registeredAt: registration.data.registeredAt,
      syncedAt: new Date(),
    };
    return synced;
  }
  
  throw new Error('Error de conexión con el servidor');
};

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, get) => ({
      pendingRegistrations: [],
      syncedRegistrations: [],
      connection: {
        isOnline: navigator.onLine,
        lastSync: null,
        isSyncing: false,
      },

      addPendingRegistration: (data) => {
        const id = generateOfflineId();
        const newRegistration: PendingRegistration = {
          id,
          type: 'sympathizer',
          data,
          createdAt: new Date(),
          attempts: 0,
        };
        
        set((state) => ({
          pendingRegistrations: [...state.pendingRegistrations, newRegistration],
        }));
        
        return id;
      },

      removePendingRegistration: (id) => {
        set((state) => ({
          pendingRegistrations: state.pendingRegistrations.filter(r => r.id !== id),
        }));
      },

      updatePendingRegistration: (id, updates) => {
        set((state) => ({
          pendingRegistrations: state.pendingRegistrations.map(r =>
            r.id === id ? { ...r, ...updates } : r
          ),
        }));
      },

      markAsSynced: (id, sympathizer) => {
        set((state) => ({
          pendingRegistrations: state.pendingRegistrations.filter(r => r.id !== id),
          syncedRegistrations: [sympathizer, ...state.syncedRegistrations],
        }));
      },

      clearSyncedRegistrations: () => {
        set({ syncedRegistrations: [] });
      },

      setOnlineStatus: (isOnline) => {
        set((state) => ({
          connection: { ...state.connection, isOnline },
        }));
      },

      setSyncing: (isSyncing) => {
        set((state) => ({
          connection: { ...state.connection, isSyncing },
        }));
      },

      setLastSync: (date) => {
        set((state) => ({
          connection: { ...state.connection, lastSync: date },
        }));
      },

      syncPendingRegistrations: async () => {
        const { pendingRegistrations, markAsSynced, updatePendingRegistration } = get();
        
        if (pendingRegistrations.length === 0) {
          return { success: 0, failed: 0 };
        }

        set((state) => ({
          connection: { ...state.connection, isSyncing: true },
        }));

        let success = 0;
        let failed = 0;

        for (const registration of pendingRegistrations) {
          try {
            const syncedSympathizer = await syncWithServer(registration);
            markAsSynced(registration.id, syncedSympathizer);
            success++;
          } catch (error) {
            updatePendingRegistration(registration.id, {
              attempts: registration.attempts + 1,
              lastError: error instanceof Error ? error.message : 'Error desconocido',
            });
            failed++;
          }
        }

        set((state) => ({
          connection: { 
            ...state.connection, 
            isSyncing: false,
            lastSync: new Date(),
          },
        }));

        return { success, failed };
      },

      getTotalRegistrations: () => {
        const { pendingRegistrations, syncedRegistrations } = get();
        return pendingRegistrations.length + syncedRegistrations.length;
      },

      getPendingCount: () => {
        return get().pendingRegistrations.length;
      },

      getSyncedCount: () => {
        return get().syncedRegistrations.length;
      },

      getRegistrationsBySection: (sectionId) => {
        const { pendingRegistrations, syncedRegistrations } = get();
        
        const pending: Sympathizer[] = pendingRegistrations
          .filter(r => r.data.sectionId === sectionId)
          .map(r => ({
            id: r.id,
            sectionId: r.data.sectionId,
            workspaceId: r.data.workspaceId,
            fullName: r.data.fullName,
            inePhoto: r.data.inePhoto,
            phone: r.data.phone,
            email: r.data.email,
            votingHistory: r.data.votingHistory,
            proposals: r.data.proposals,
            comments: r.data.comments,
            registeredBy: r.data.registeredBy,
            registeredAt: r.data.registeredAt,
          }));
        
        const synced = syncedRegistrations.filter(r => r.sectionId === sectionId);
        
        return [...pending, ...synced];
      },

      getRegistrationsToday: () => {
        const { pendingRegistrations, syncedRegistrations } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const pending: Sympathizer[] = pendingRegistrations
          .filter(r => new Date(r.createdAt) >= today)
          .map(r => ({
            id: r.id,
            sectionId: r.data.sectionId,
            workspaceId: r.data.workspaceId,
            fullName: r.data.fullName,
            inePhoto: r.data.inePhoto,
            phone: r.data.phone,
            email: r.data.email,
            votingHistory: r.data.votingHistory,
            proposals: r.data.proposals,
            comments: r.data.comments,
            registeredBy: r.data.registeredBy,
            registeredAt: r.data.registeredAt,
          }));

        const synced = syncedRegistrations.filter(r => {
          const regDate = r.registeredAt ? new Date(r.registeredAt) : new Date();
          return regDate >= today;
        });

        return [...pending, ...synced];
      },
    }),
    {
      name: 'offline-storage',
      partialize: (state) => ({
        pendingRegistrations: state.pendingRegistrations,
        syncedRegistrations: state.syncedRegistrations,
        connection: {
          ...state.connection,
          isOnline: true, // Siempre empezar como online
          isSyncing: false, // Resetear estado de sync
        },
      }),
    }
  )
);

// Hook para detectar estado de conexión
export const useConnectionDetector = () => {
  const { setOnlineStatus, syncPendingRegistrations, connection } = useOfflineStore();

  useEffect(() => {
    const handleOnline = () => {
      setOnlineStatus(true);
      // Auto-sync cuando vuelve la conexión
      setTimeout(() => {
        syncPendingRegistrations();
      }, 1000);
    };

    const handleOffline = () => {
      setOnlineStatus(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Verificar estado inicial
    setOnlineStatus(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus, syncPendingRegistrations]);

  return connection;
};
