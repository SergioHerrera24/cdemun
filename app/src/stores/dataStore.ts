import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Workspace,
  PoliticalParty,
  Municipality,
  ElectoralSection,
  Sympathizer,
  PREPData,
  VoteProjection,
  SentimentAnalysis,
  ActivityLog,
  License,
} from '@/types';

interface DataState {
  // Datos maestros
  parties: PoliticalParty[];
  municipalities: Municipality[];
  prepData: PREPData | null;
  
  // Workspaces
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  
  // Secciones y simpatizantes
  sections: ElectoralSection[];
  sympathizers: Sympathizer[];
  
  // Proyecciones y análisis
  projections: VoteProjection[];
  sentiments: SentimentAnalysis[];
  
  // Licencias y actividad
  licenses: License[];
  activityLogs: ActivityLog[];
  
  // Acciones
  setPrepData: (data: PREPData) => void;
  addWorkspace: (workspace: Workspace) => void;
  addSympathizer: (sympathizer: Sympathizer) => void;
  updateSectionStatus: (sectionId: number, status: ElectoralSection['status']) => void;
  addActivityLog: (log: ActivityLog) => void;
  getSectionsByWorkspace: (workspaceId: string) => ElectoralSection[];
  getSympathizersBySection: (sectionId: number) => Sympathizer[];
  getProjectionByMunicipality: (municipalityId: string) => VoteProjection | undefined;
}

// Datos de ejemplo
const demoParties: PoliticalParty[] = [
  { id: 'p1', name: 'Partido Acción Nacional', acronym: 'PAN', color: '#0055A4', logo: '/logos/pan.png' },
  { id: 'p2', name: 'Partido Revolucionario Institucional', acronym: 'PRI', color: '#009150', logo: '/logos/pri.png' },
  { id: 'p3', name: 'Partido de la Revolución Democrática', acronym: 'PRD', color: '#FFD700', logo: '/logos/prd.png' },
  { id: 'p4', name: 'Movimiento Regeneración Nacional', acronym: 'MORENA', color: '#B5261E', logo: '/logos/morena.png' },
  { id: 'p5', name: 'Partido Verde Ecologista', acronym: 'PVEM', color: '#00A651', logo: '/logos/pvem.png' },
];

const demoMunicipalities: Municipality[] = [
  { id: 'm1', name: 'Guadalajara', state: 'Jalisco', totalSections: 150, totalVoters: 850000 },
  { id: 'm2', name: 'Zapopan', state: 'Jalisco', totalSections: 120, totalVoters: 620000 },
  { id: 'm3', name: 'Monterrey', state: 'Nuevo León', totalSections: 200, totalVoters: 980000 },
  { id: 'm4', name: 'Ciudad de México', state: 'CDMX', totalSections: 300, totalVoters: 1500000 },
];

// Generar secciones de ejemplo
const generateSections = (): ElectoralSection[] => {
  const sections: ElectoralSection[] = [];
  const municipalities = ['m1', 'm2', 'm3', 'm4'];
  
  municipalities.forEach((munId, munIndex) => {
    const mun = demoMunicipalities[munIndex];
    for (let i = 1; i <= Math.min(mun.totalSections, 50); i++) {
      const sectionId = parseInt(`${munIndex + 1}${i.toString().padStart(3, '0')}`);
      const totalVoters = Math.floor(Math.random() * 2000) + 500;
      const votesTotal = Math.floor(totalVoters * (0.6 + Math.random() * 0.3));
      const votesNull = Math.floor(votesTotal * 0.02);
      
      const votesByParty: Record<string, number> = {};
      demoParties.forEach(party => {
        votesByParty[party.id] = Math.floor(Math.random() * votesTotal * 0.3);
      });
      
      const sympathyScore = Math.random() * 100;
      let status: ElectoralSection['status'] = 'bien';
      if (sympathyScore < 40) status = 'critico';
      else if (sympathyScore < 70) status = 'regular';
      
      sections.push({
        id: sectionId,
        municipalityId: munId,
        totalVoters,
        votesTotal,
        votesNull,
        votesByParty,
        location: {
          lat: 19.4326 + (Math.random() - 0.5) * 2,
          lng: -99.1332 + (Math.random() - 0.5) * 2,
        },
        status,
        sympathyScore,
        registeredSympathizers: Math.floor(Math.random() * 100),
        targetSympathizers: Math.floor(totalVoters * 0.4),
      });
    }
  });
  
  return sections;
};

const demoSections = generateSections();

const demoWorkspaces: Workspace[] = [
  {
    id: 'ws-1',
    name: 'Campaña Guadalajara 2024',
    adminId: '2',
    partyId: 'p1',
    municipalityId: 'm1',
    licenseType: 'temporal',
    licenseExpiry: new Date('2024-12-31'),
    isActive: true,
    createdAt: new Date(),
    memberCount: 25,
  },
];

const demoSympathizers: Sympathizer[] = [];

const demoProjections: VoteProjection[] = [
  {
    municipalityId: 'm1',
    totalVotesNeeded: 425000,
    currentHardVotes: 180000,
    currentSoftVotes: 85000,
    switchVotesNeeded: 160000,
    marginToWin: 0.5,
    historicalParticipation: 0.68,
  },
  {
    municipalityId: 'm2',
    totalVotesNeeded: 310000,
    currentHardVotes: 140000,
    currentSoftVotes: 65000,
    switchVotesNeeded: 105000,
    marginToWin: 0.5,
    historicalParticipation: 0.72,
  },
];

const demoSentiments: SentimentAnalysis[] = demoSections.slice(0, 20).map(section => ({
  sectionId: section.id,
  overallSentiment: Math.random() > 0.6 ? 'positive' : Math.random() > 0.3 ? 'neutral' : 'negative',
  score: Math.random() * 100,
  topProposals: ['Seguridad', 'Empleo', 'Salud'].sort(() => Math.random() - 0.5).slice(0, 2),
  topConcerns: ['Corrupción', 'Inflación', 'Educación'].sort(() => Math.random() - 0.5).slice(0, 2),
  keywords: ['cambio', 'mejora', 'futuro', 'esperanza'],
}));

const demoActivityLogs: ActivityLog[] = [
  {
    id: '1',
    userId: '5',
    userName: 'Pedro Sánchez',
    action: 'Registro de simpatizante',
    details: 'Registró a Juan Martínez en sección 101',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    workspaceId: 'ws-1',
  },
  {
    id: '2',
    userId: '3',
    userName: 'Juan Pérez',
    action: 'Actualización de sección',
    details: 'Sección 102 cambió a estado CRÍTICO',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    workspaceId: 'ws-1',
  },
  {
    id: '3',
    userId: '4',
    userName: 'Ana López',
    action: 'Análisis de sentimiento',
    details: 'Generó reporte de IA para secciones 101-105',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    workspaceId: 'ws-1',
  },
];

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      parties: demoParties,
      municipalities: demoMunicipalities,
      prepData: null,
      workspaces: demoWorkspaces,
      currentWorkspace: demoWorkspaces[0],
      sections: demoSections,
      sympathizers: demoSympathizers,
      projections: demoProjections,
      sentiments: demoSentiments,
      licenses: [],
      activityLogs: demoActivityLogs,

      setPrepData: (data) => set({ prepData: data }),

      addWorkspace: (workspace) =>
        set((state) => ({
          workspaces: [...state.workspaces, workspace],
        })),

      addSympathizer: (sympathizer) =>
        set((state) => {
          // Actualizar contador en la sección
          const updatedSections = state.sections.map(s =>
            s.id === sympathizer.sectionId
              ? { ...s, registeredSympathizers: s.registeredSympathizers + 1 }
              : s
          );
          
          // Agregar log de actividad
          const newLog: ActivityLog = {
            id: Date.now().toString(),
            userId: sympathizer.registeredBy,
            userName: 'Brigadista',
            action: 'Registro de simpatizante',
            details: `Registró a ${sympathizer.fullName} en sección ${sympathizer.sectionId}`,
            timestamp: new Date(),
            workspaceId: sympathizer.workspaceId,
          };
          
          return {
            sympathizers: [...state.sympathizers, sympathizer],
            sections: updatedSections,
            activityLogs: [newLog, ...state.activityLogs].slice(0, 50),
          };
        }),

      updateSectionStatus: (sectionId, status) =>
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === sectionId ? { ...s, status } : s
          ),
        })),

      addActivityLog: (log) =>
        set((state) => ({
          activityLogs: [log, ...state.activityLogs].slice(0, 50),
        })),

      getSectionsByWorkspace: (workspaceId) => {
        const workspace = get().workspaces.find(w => w.id === workspaceId);
        if (!workspace) return [];
        return get().sections.filter(s => s.municipalityId === workspace.municipalityId);
      },

      getSympathizersBySection: (sectionId) => {
        return get().sympathizers.filter(s => s.sectionId === sectionId);
      },

      getProjectionByMunicipality: (municipalityId) => {
        return get().projections.find(p => p.municipalityId === municipalityId);
      },
    }),
    {
      name: 'data-storage',
    }
  )
);
