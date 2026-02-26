import { useEffect, useState, useCallback, useRef } from 'react';
import { useOfflineStore } from '@/stores/offlineStore';
import { toast } from 'sonner';

export interface ConnectionStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSync: Date | null;
  pendingCount: number;
}

export function useConnection() {
  const { 
    connection, 
    pendingRegistrations,
    setOnlineStatus, 
    syncPendingRegistrations,
    setSyncing,
  } = useOfflineStore();
  
  const [status, setStatus] = useState<ConnectionStatus>({
    isOnline: navigator.onLine,
    isSyncing: false,
    lastSync: null,
    pendingCount: 0,
  });
  
  const syncInProgress = useRef(false);

  // Actualizar estado cuando cambia el store
  useEffect(() => {
    setStatus({
      isOnline: connection.isOnline,
      isSyncing: connection.isSyncing,
      lastSync: connection.lastSync,
      pendingCount: pendingRegistrations.length,
    });
  }, [connection, pendingRegistrations]);

  // Detectar cambios de conexión
  useEffect(() => {
    const handleOnline = () => {
      setOnlineStatus(true);
      toast.success('Conexión restaurada', {
        description: 'Se sincronizarán los registros pendientes automáticamente.',
      });
      
      // Auto-sync después de 1 segundo
      setTimeout(() => {
        triggerSync();
      }, 1000);
    };

    const handleOffline = () => {
      setOnlineStatus(false);
      toast.info('Modo offline activado', {
        description: 'Los registros se guardarán localmente y se sincronizarán cuando haya conexión.',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Estado inicial
    setOnlineStatus(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);

  // Función para forzar sincronización
  const triggerSync = useCallback(async () => {
    if (syncInProgress.current || pendingRegistrations.length === 0) {
      return { success: 0, failed: 0 };
    }

    syncInProgress.current = true;
    setSyncing(true);

    try {
      const result = await syncPendingRegistrations();
      
      if (result.success > 0) {
        toast.success(`Sincronización completada`, {
          description: `${result.success} registros sincronizados correctamente.`,
        });
      }
      
      if (result.failed > 0) {
        toast.error(`Error en sincronización`, {
          description: `${result.failed} registros no pudieron sincronizarse.`,
        });
      }

      return result;
    } catch (error) {
      toast.error('Error de sincronización', {
        description: 'No se pudieron sincronizar los registros.',
      });
      return { success: 0, failed: pendingRegistrations.length };
    } finally {
      syncInProgress.current = false;
      setSyncing(false);
    }
  }, [pendingRegistrations.length, setSyncing, syncPendingRegistrations]);

  // Verificar conexión periódicamente (cada 30 segundos)
  useEffect(() => {
    const interval = setInterval(() => {
      const currentlyOnline = navigator.onLine;
      
      if (currentlyOnline !== connection.isOnline) {
        setOnlineStatus(currentlyOnline);
        
        if (currentlyOnline && pendingRegistrations.length > 0) {
          triggerSync();
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [connection.isOnline, pendingRegistrations.length, setOnlineStatus, triggerSync]);

  return {
    ...status,
    triggerSync,
    hasPendingSync: pendingRegistrations.length > 0,
  };
}
