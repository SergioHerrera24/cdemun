// Tipos para datos del PREP (Programa de Resultados Electorales Preliminares)

export interface PrepCasilla {
  claveCasilla: string;
  claveActa: string;
  idEntidad: number;
  entidad: string;
  idMunicipio: string;
  municipio: string;
  seccion: number;
  idCasilla: string;
  tipoCasilla: string;
  extContigua: string;
  listaNominal: number;
  totalVotosAsentado: number;
  totalVotosCalculado: number;
  votos: {
    PAN: number;
    PRI: number;
    PVEM: number;
    PT: number;
    MC: number;
    MOR: number;
    CAND_IND_1: number;
    CAND_IND_2: number;
    C_PVEM_MOR: number;
    NO_REGISTRADAS: number;
    NULOS: number;
  };
  contabilizada: boolean;
}

export interface PrepMunicipio {
  id: string;
  nombre: string;
  idEntidad: number;
  entidad: string;
  secciones: number | Set<number>;
  casillas: number;
  listaNominal: number;
  votosTotales: number;
  votosPorPartido: Record<string, number>;
  votosNulos: number;
  votosNoRegistradas: number;
  participacion: number;
}

export interface PrepPartido {
  id: string;
  nombre: string;
  color: string;
  logo?: string;
}

export interface PrepResumen {
  totalCasillas: number;
  totalMunicipios: number;
  totalSecciones: number;
  totalListaNominal: number;
  totalVotos: number;
  totalVotosNulos: number;
  totalVotosNoRegistradas: number;
  participacion: number;
  votosPorPartido: Record<string, number>;
  ganador: { partido: string; votos: number } | null;
}

// Configuración del workspace del admin basada en PREP
export interface WorkspaceConfig {
  municipioId: string;
  municipioNombre: string;
  partidoId: string;
  partidoNombre: string;
  color: string;
}

// Proyección electoral calculada
export interface ProyeccionElectoral {
  votosActuales: number;
  votosNecesarios: number;
  porcentajeActual: number;
  porcentajeNecesario: number;
  posicion: number;
  diferenciaConPrimero: number;
  esPosibleGanar: boolean;
  escenarios: {
    optimista: number;
    probable: number;
    pesimista: number;
  };
}

// Comparativa entre PREP histórico y campaña actual
export interface ComparativaCampana {
  seccion: number;
  datosPrep: {
    votosPorPartido: Record<string, number>;
    ganador: string;
    participacion: number;
  };
  datosCampaña: {
    simpatizantes: number;
    comprometidos: number;
    indecisos: number;
  };
  proyeccion: {
    votosEsperados: number;
    variacion: number;
  };
}
