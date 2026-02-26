// Tipos del Sistema Electoral PREP

export type UserRole = 'super' | 'admin' | 'analyst' | 'marketing' | 'brigadista';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  workspaceId?: string;
  assignedSections?: number[];
  createdAt: Date;
  lastLogin?: Date;
}

export interface Workspace {
  id: string;
  name: string;
  adminId: string;
  partyId: string;
  municipalityId: string;
  licenseType: 'temporal' | 'vitalicia';
  licenseExpiry?: Date;
  isActive: boolean;
  createdAt: Date;
  memberCount: number;
}

export interface PoliticalParty {
  id: string;
  name: string;
  acronym: string;
  color: string;
  logo: string;
}

export interface Municipality {
  id: string;
  name: string;
  state: string;
  totalSections: number;
  totalVoters: number;
}

export interface ElectoralSection {
  id: number;
  municipalityId: string;
  totalVoters: number;
  votesTotal: number;
  votesNull: number;
  votesByParty: Record<string, number>;
  location: {
    lat: number;
    lng: number;
  };
  status: 'bien' | 'regular' | 'critico';
  sympathyScore: number;
  registeredSympathizers: number;
  targetSympathizers: number;
}

export interface Sympathizer {
  id: string;
  sectionId: number;
  workspaceId: string;
  fullName: string;
  inePhoto?: string;
  phone?: string;
  email?: string;
  votingHistory: {
    election: string;
    party: string;
  }[];
  proposals?: string;
  comments?: string;
  registeredBy: string;
  registeredAt: Date;
  sentiment?: 'positive' | 'neutral' | 'negative';
  syncedAt?: Date;
}

export interface PREPData {
  municipalityId: string;
  sections: ElectoralSection[];
  lastUpdated: Date;
}

export interface VoteProjection {
  municipalityId: string;
  totalVotesNeeded: number;
  currentHardVotes: number;
  currentSoftVotes: number;
  switchVotesNeeded: number;
  marginToWin: number;
  historicalParticipation: number;
}

export interface SentimentAnalysis {
  sectionId: number;
  overallSentiment: 'positive' | 'neutral' | 'negative';
  score: number;
  topProposals: string[];
  topConcerns: string[];
  keywords: string[];
}

export interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number;
  sectionId: number;
}

export interface License {
  id: string;
  workspaceId: string;
  type: 'temporal' | 'vitalicia';
  startDate: Date;
  expiryDate?: Date;
  isActive: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: Date;
  workspaceId?: string;
}
