import type { PrepCasilla, PrepMunicipio, PrepPartido, PrepResumen } from '@/types/prep';

export function parsePrepCSV(csvText: string): {
  casillas: PrepCasilla[];
  municipios: PrepMunicipio[];
  partidos: PrepPartido[];
  resumen: PrepResumen;
} {
  const lines = csvText.split('\n');
  
  // Encontrar la línea de encabezados (la que contiene CLAVE_CASILLA)
  let headerLineIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('CLAVE_CASILLA')) {
      headerLineIndex = i;
      break;
    }
  }
  
  if (headerLineIndex === -1) {
    throw new Error('No se encontró el encabezado del archivo PREP');
  }
  
  // Parsear encabezados
  const headers = parseCSVLine(lines[headerLineIndex]);
  
  // Encontrar índices de columnas importantes
  const getIndex = (name: string) => headers.findIndex(h => h.toUpperCase().includes(name.toUpperCase()));
  
  const indices = {
    claveCasilla: getIndex('CLAVE_CASILLA'),
    claveActa: getIndex('CLAVE_ACTA'),
    idEntidad: getIndex('ID_ENTIDAD'),
    entidad: getIndex('ENTIDAD'),
    idMunicipio: getIndex('ID_MUNICIPIO'),
    municipio: getIndex('MUNICIPIO'),
    seccion: getIndex('SECCION'),
    idCasilla: getIndex('ID_CASILLA'),
    tipoCasilla: getIndex('TIPO_CASILLA'),
    extContigua: getIndex('EXT_CONTIGUA'),
    listaNominal: getIndex('LISTA_NOMINAL'),
    totalVotosAsentado: getIndex('TOTAL_VOTOS_ASENTADO'),
    totalVotosCalculado: getIndex('TOTAL_VOTOS_CALCULADO'),
    pan: getIndex('PAN'),
    pri: getIndex('PRI'),
    pvem: getIndex('PVEM'),
    pt: getIndex('PT'),
    mc: getIndex('MC'),
    mor: getIndex('MOR'),
    candInd1: getIndex('CAND_IND_1'),
    candInd2: getIndex('CAND_IND_2'),
    cPvemMor: getIndex('C_PVEM_MOR'),
    noRegistradas: getIndex('NO_REGISTRADAS'),
    nulos: getIndex('NULOS'),
    contabilizada: getIndex('CONTABILIZADA'),
  };
  
  const casillas: PrepCasilla[] = [];
  const municipiosMap = new Map<string, PrepMunicipio>();
  
  // Partidos disponibles en el PREP
  const partidos: PrepPartido[] = [
    { id: 'PAN', nombre: 'PAN', color: '#0055A4' },
    { id: 'PRI', nombre: 'PRI', color: '#009150' },
    { id: 'PVEM', nombre: 'PVEM', color: '#00A651' },
    { id: 'PT', nombre: 'PT', color: '#E30613' },
    { id: 'MC', nombre: 'Movimiento Ciudadano', color: '#FF8C00' },
    { id: 'MOR', nombre: 'MORENA', color: '#B5261E' },
    { id: 'C_PVEM_MOR', nombre: 'Coalición PVEM-MORENA', color: '#6B8E23' },
    { id: 'CAND_IND_1', nombre: 'Candidato Independiente 1', color: '#808080' },
    { id: 'CAND_IND_2', nombre: 'Candidato Independiente 2', color: '#A9A9A9' },
  ];
  
  let totalVotosNulos = 0;
  let totalVotosNoRegistradas = 0;
  let totalListaNominal = 0;
  let totalVotos = 0;
  
  // Parsear datos de casillas
  for (let i = headerLineIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('﻿')) continue;
    
    const values = parseCSVLine(line);
    if (values.length < 10) continue;
    
    // Verificar si está contabilizada
    const contabilizada = values[indices.contabilizada]?.trim() === '1';
    
    const parseNumber = (val: string): number => {
      if (!val || val === 'SIN DATO' || val === 'SIN ACTA' || val === '-') return 0;
      const num = parseInt(val.replace(/'/g, '').trim(), 10);
      return isNaN(num) ? 0 : num;
    };
    
    const idMunicipio = values[indices.idMunicipio]?.replace(/'/g, '').trim() || '';
    const nombreMunicipio = values[indices.municipio]?.replace(/'/g, '').trim() || '';
    const seccion = parseNumber(values[indices.seccion]);
    
    const votos = {
      PAN: parseNumber(values[indices.pan]),
      PRI: parseNumber(values[indices.pri]),
      PVEM: parseNumber(values[indices.pvem]),
      PT: parseNumber(values[indices.pt]),
      MC: parseNumber(values[indices.mc]),
      MOR: parseNumber(values[indices.mor]),
      CAND_IND_1: parseNumber(values[indices.candInd1]),
      CAND_IND_2: parseNumber(values[indices.candInd2]),
      C_PVEM_MOR: parseNumber(values[indices.cPvemMor]),
      NO_REGISTRADAS: parseNumber(values[indices.noRegistradas]),
      NULOS: parseNumber(values[indices.nulos]),
    };
    
    const listaNominal = parseNumber(values[indices.listaNominal]);
    const totalVotosAsentado = parseNumber(values[indices.totalVotosAsentado]);
    
    const casilla: PrepCasilla = {
      claveCasilla: values[indices.claveCasilla]?.replace(/'/g, '').trim() || '',
      claveActa: values[indices.claveActa]?.replace(/'/g, '').trim() || '',
      idEntidad: parseNumber(values[indices.idEntidad]),
      entidad: values[indices.entidad]?.replace(/'/g, '').trim() || '',
      idMunicipio,
      municipio: nombreMunicipio,
      seccion,
      idCasilla: values[indices.idCasilla]?.replace(/'/g, '').trim() || '',
      tipoCasilla: values[indices.tipoCasilla]?.replace(/'/g, '').trim() || '',
      extContigua: values[indices.extContigua]?.replace(/'/g, '').trim() || '',
      listaNominal,
      totalVotosAsentado,
      totalVotosCalculado: parseNumber(values[indices.totalVotosCalculado]),
      votos,
      contabilizada,
    };
    
    casillas.push(casilla);
    
    // Acumular por municipio
    if (!municipiosMap.has(idMunicipio)) {
      municipiosMap.set(idMunicipio, {
        id: idMunicipio,
        nombre: nombreMunicipio,
        idEntidad: casilla.idEntidad,
        entidad: casilla.entidad,
        secciones: new Set(),
        casillas: 0,
        listaNominal: 0,
        votosTotales: 0,
        votosPorPartido: {},
        votosNulos: 0,
        votosNoRegistradas: 0,
        participacion: 0,
      });
    }
    
    const mun = municipiosMap.get(idMunicipio)!;
    (mun.secciones as Set<number>).add(seccion);
    mun.casillas++;
    mun.listaNominal += listaNominal;
    mun.votosTotales += totalVotosAsentado;
    mun.votosNulos += votos.NULOS;
    mun.votosNoRegistradas += votos.NO_REGISTRADAS;
    
    // Acumular votos por partido
    Object.entries(votos).forEach(([partido, cantidad]) => {
      if (partido !== 'NULOS' && partido !== 'NO_REGISTRADAS') {
        mun.votosPorPartido[partido] = (mun.votosPorPartido[partido] || 0) + cantidad;
      }
    });
    
    // Totales globales
    totalVotosNulos += votos.NULOS;
    totalVotosNoRegistradas += votos.NO_REGISTRADAS;
    totalListaNominal += listaNominal;
    totalVotos += totalVotosAsentado;
  }
  
  // Calcular participación para cada municipio
  const municipios = Array.from(municipiosMap.values()).map(m => ({
    ...m,
    secciones: (m.secciones as Set<number>).size,
    participacion: m.listaNominal > 0 ? (m.votosTotales / m.listaNominal) * 100 : 0,
  }));
  
  // Calcular totales globales por partido
  const votosTotalesPorPartido: Record<string, number> = {};
  casillas.forEach(c => {
    Object.entries(c.votos).forEach(([partido, cantidad]) => {
      if (partido !== 'NULOS' && partido !== 'NO_REGISTRADAS') {
        votosTotalesPorPartido[partido] = (votosTotalesPorPartido[partido] || 0) + cantidad;
      }
    });
  });
  
  // Determinar ganador global
  const ganador = Object.entries(votosTotalesPorPartido)
    .sort((a, b) => b[1] - a[1])[0];
  
  const resumen: PrepResumen = {
    totalCasillas: casillas.length,
    totalMunicipios: municipios.length,
    totalSecciones: new Set(casillas.map(c => c.seccion)).size,
    totalListaNominal,
    totalVotos,
    totalVotosNulos,
    totalVotosNoRegistradas,
    participacion: totalListaNominal > 0 ? (totalVotos / totalListaNominal) * 100 : 0,
    votosPorPartido: votosTotalesPorPartido,
    ganador: ganador ? { partido: ganador[0], votos: ganador[1] } : null,
  };
  
  return { casillas, municipios, partidos, resumen };
}

// Función auxiliar para parsear línea CSV respetando comillas
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

// Función para calcular votos necesarios para ganar
export function calcularVotosParaGanar(
  votosActuales: number,
  listaNominal: number,
  votosPrimerLugar: number
): {
  votosNecesarios: number;
  porcentajeNecesario: number;
  diferenciaConPrimero: number;
  esPosible: boolean;
} {
  // Mayoría simple = 50% + 1 de los votos válidos
  const votosValidos = listaNominal * 0.7; // Estimación de participación
  const mayoriaSimple = Math.floor(votosValidos / 2) + 1;
  
  const votosNecesarios = Math.max(0, mayoriaSimple - votosActuales);
  const diferenciaConPrimero = votosPrimerLugar - votosActuales;
  
  return {
    votosNecesarios,
    porcentajeNecesario: listaNominal > 0 ? (votosNecesarios / listaNominal) * 100 : 0,
    diferenciaConPrimero,
    esPosible: votosNecesarios <= listaNominal * 0.3, // Si es posible obtener esos votos
  };
}

// Función para obtener datos de una sección específica
export function getDatosSeccion(
  casillas: PrepCasilla[],
  seccion: number
): {
  casillas: PrepCasilla[];
  totalVotos: number;
  votosPorPartido: Record<string, number>;
  listaNominal: number;
  ganador: { partido: string; votos: number } | null;
} {
  const casillasSeccion = casillas.filter(c => c.seccion === seccion);
  
  const votosPorPartido: Record<string, number> = {};
  let totalVotos = 0;
  let listaNominal = 0;
  
  casillasSeccion.forEach(c => {
    totalVotos += c.totalVotosAsentado;
    listaNominal += c.listaNominal;
    
    Object.entries(c.votos).forEach(([partido, cantidad]) => {
      if (partido !== 'NULOS' && partido !== 'NO_REGISTRADAS') {
        votosPorPartido[partido] = (votosPorPartido[partido] || 0) + cantidad;
      }
    });
  });
  
  const ganador = Object.entries(votosPorPartido)
    .sort((a, b) => b[1] - a[1])[0];
  
  return {
    casillas: casillasSeccion,
    totalVotos,
    votosPorPartido,
    listaNominal,
    ganador: ganador ? { partido: ganador[0], votos: ganador[1]     } : null,
  };
}

