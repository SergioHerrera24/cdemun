import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  allUsers: User[];
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  // Gestión de usuarios (solo Super Admin)
  createUser: (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => User | null;
  updateUser: (userId: string, updates: Partial<User>) => void;
  deleteUser: (userId: string) => void;
  getUsersByRole: (role: UserRole) => User[];
  getUsersByWorkspace: (workspaceId: string) => User[];
  validatePassword: (email: string, password: string) => boolean;
  changePassword: (userId: string, newPassword: string) => void;
}

// Usuarios de demo
const demoUsers: Record<string, { password: string; user: User }> = {
  'ceo@prep.mx': {
    password: 'ceo123',
    user: {
      id: '1',
      name: 'Carlos Mendoza',
      email: 'ceo@prep.mx',
      role: 'super',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ceo',
      createdAt: new Date(),
    },
  },
  'admin@partido.mx': {
    password: 'admin123',
    user: {
      id: '2',
      name: 'María González',
      email: 'admin@partido.mx',
      role: 'admin',
      workspaceId: 'ws-1',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      createdAt: new Date(),
    },
  },
  'analista@partido.mx': {
    password: 'analista123',
    user: {
      id: '3',
      name: 'Juan Pérez',
      email: 'analista@partido.mx',
      role: 'analyst',
      workspaceId: 'ws-1',
      assignedSections: [101, 102, 103, 104, 105],
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=analista',
      createdAt: new Date(),
    },
  },
  'marketing@partido.mx': {
    password: 'marketing123',
    user: {
      id: '4',
      name: 'Ana López',
      email: 'marketing@partido.mx',
      role: 'marketing',
      workspaceId: 'ws-1',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marketing',
      createdAt: new Date(),
    },
  },
  'brigadista@partido.mx': {
    password: 'brigadista123',
    user: {
      id: '5',
      name: 'Pedro Sánchez',
      email: 'brigadista@partido.mx',
      role: 'brigadista',
      workspaceId: 'ws-1',
      assignedSections: [101, 102],
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=brigadista',
      createdAt: new Date(),
    },
  },
};

// Almacenamiento separado para contraseñas (en producción esto iría en backend)
let userPasswords: Record<string, string> = {};

// Inicializar contraseñas de demo
Object.entries(demoUsers).forEach(([email, data]) => {
  userPasswords[email] = data.password;
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      allUsers: Object.values(demoUsers).map(d => d.user),

      login: async (email: string, password: string) => {
        const storedPassword = userPasswords[email];
        const user = get().allUsers.find(u => u.email === email);
        
        if (storedPassword && storedPassword === password && user) {
          set({
            user: { ...user, lastLogin: new Date() },
            isAuthenticated: true,
          });
          return true;
        }
        return false;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      switchRole: (role: UserRole) => {
        set((state) => ({
          user: state.user ? { ...state.user, role } : null,
        }));
      },

      createUser: (userData) => {
        const { password, ...userWithoutPassword } = userData;
        
        // Verificar si el email ya existe
        if (get().allUsers.some(u => u.email === userWithoutPassword.email)) {
          return null;
        }

        const newUser: User = {
          ...userWithoutPassword,
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: new Date(),
        };

        // Guardar contraseña
        userPasswords[newUser.email] = password;

        set((state) => ({
          allUsers: [...state.allUsers, newUser],
        }));

        return newUser;
      },

      updateUser: (userId, updates) => {
        set((state) => ({
          allUsers: state.allUsers.map(u =>
            u.id === userId ? { ...u, ...updates } : u
          ),
        }));
      },

      deleteUser: (userId) => {
        const user = get().allUsers.find(u => u.id === userId);
        if (user) {
          delete userPasswords[user.email];
          set((state) => ({
            allUsers: state.allUsers.filter(u => u.id !== userId),
          }));
        }
      },

      getUsersByRole: (role) => {
        return get().allUsers.filter(u => u.role === role);
      },

      getUsersByWorkspace: (workspaceId) => {
        return get().allUsers.filter(u => u.workspaceId === workspaceId);
      },

      validatePassword: (email, password) => {
        return userPasswords[email] === password;
      },

      changePassword: (userId, newPassword) => {
        const user = get().allUsers.find(u => u.id === userId);
        if (user) {
          userPasswords[user.email] = newPassword;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        allUsers: state.allUsers,
      }),
    }
  )
);
