export type CuriRole =
  | 'jugando'
  | 'charlando'
  | 'tomando-sol'
  | 'arbolito'
  | 'mateando'
  | 'pinguino'
  | 'perro'
  | 'barrilete';

export interface CuriCharacter {
  id: string;
  role: CuriRole;
  name: string;
  zone: 'parque' | 'ria' | 'casas' | 'arbolito';
  x: number; // 0..1
  y: number; // 0..1
  vx: number;
  vy: number;
  color: string;
  hatColor: string;
  quote: string;
  hopOffset: number;
  hopVel: number;
  facing: 1 | -1;
  dragging?: boolean;
}

export interface CuriProp {
  id: string;
  kind: 'mate' | 'pelota' | 'farolito' | 'fogata';
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export const CURI_QUOTES: Record<CuriRole, string[]> = {
  jugando: ['¡Pasamela!', '¡Golazo en el Parque!', '¡Corran que viene el viento!', '¡Un pique más!'],
  charlando: ['¿Viste la marea hoy?', 'Che, ¡qué lindos colores!', 'Salimos a caminar un rato.', '¿Sale un café?'],
  'tomando-sol': ['¡A aprovechar el solecito!', '12°C = verano patagónico.', 'Qué paz en la vereda.', 'Cargando vitamina D.'],
  arbolito: ['¡Qué alto es el Arbolito!', '¡Sacame una foto acá!', 'Brilla re lindo de noche.', 'Un clásico de Gallegos.'],
  mateando: ['¡Está re bueno el mate!', '¿Dulce o amargo?', 'Traé las facturas.', 'Cebate uno cortito.'],
  pinguino: ['¡Cuak! (en patagónico)', '¿Acá hay pescadito?', 'Qué frío lindo.', 'Me perdí camino al faro.'],
  perro: ['¡Guau!', '*corre detrás del viento*', '¿Me tirás la pelota?', 'Feliz en el Parque.'],
  barrilete: ['¡Vuela altísimo!', '¡Se lo lleva la ráfaga!', '¡Atajá el hilo!', '¡Viva el viento!'],
};

export const ROLE_LABELS: Record<CuriRole, string> = {
  jugando: 'Jugando',
  charlando: 'Charlando',
  'tomando-sol': 'Tomando sol',
  arbolito: 'Viendo el Arbolito',
  mateando: 'Mateando',
  pinguino: 'Pingüino',
  perro: 'Perrito',
  barrilete: 'Barrilete',
};

const PALETTES = [
  { color: '#f97316', hatColor: '#fde047' },
  { color: '#38bdf8', hatColor: '#f8fafc' },
  { color: '#a78bfa', hatColor: '#fb7185' },
  { color: '#34d399', hatColor: '#fde047' },
  { color: '#f43f5e', hatColor: '#f8fafc' },
  { color: '#facc15', hatColor: '#0ea5e9' },
];

export function pickRandomQuote(role: CuriRole, rng: () => number = Math.random): string {
  const list = CURI_QUOTES[role];
  return list[Math.floor(rng() * list.length)] ?? '¡Hola Gallegos!';
}

export function createInitialCuris(): CuriCharacter[] {
  return [
    // Parque Urbano (izq-arriba) — gente jugando y barrilete
    {
      id: 'c-parque-1',
      role: 'jugando',
      name: 'Tomi',
      zone: 'parque',
      x: 0.14,
      y: 0.36,
      vx: 0.035,
      vy: 0.01,
      color: '#f97316',
      hatColor: '#fde047',
      quote: '¡Golazo en el Parque!',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    {
      id: 'c-parque-2',
      role: 'jugando',
      name: 'Mati',
      zone: 'parque',
      x: 0.27,
      y: 0.42,
      vx: -0.028,
      vy: 0.012,
      color: '#38bdf8',
      hatColor: '#f8fafc',
      quote: '¡Pasamela!',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
    {
      id: 'c-parque-3',
      role: 'barrilete',
      name: 'Cami',
      zone: 'parque',
      x: 0.21,
      y: 0.29,
      vx: 0.01,
      vy: 0,
      color: '#a78bfa',
      hatColor: '#fb7185',
      quote: '¡Vuela altísimo!',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    // La Ría (derecha-arriba) — gente charlando en la costanera y pingüino
    {
      id: 'c-ria-1',
      role: 'charlando',
      name: 'Sofi',
      zone: 'ria',
      x: 0.67,
      y: 0.40,
      vx: 0.008,
      vy: 0,
      color: '#34d399',
      hatColor: '#fde047',
      quote: '¿Viste la marea hoy?',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    {
      id: 'c-ria-2',
      role: 'charlando',
      name: 'Fran',
      zone: 'ria',
      x: 0.74,
      y: 0.405,
      vx: -0.008,
      vy: 0,
      color: '#f43f5e',
      hatColor: '#f8fafc',
      quote: '¡Qué lindos colores!',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
    {
      id: 'c-ria-3',
      role: 'pinguino',
      name: 'Pingu',
      zone: 'ria',
      x: 0.87,
      y: 0.41,
      vx: -0.016,
      vy: 0.004,
      color: '#1e293b',
      hatColor: '#f97316',
      quote: 'Me perdí camino al faro.',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
    // Casas del barrio (izq-abajo) — gente tomando sol y mateando en la vereda
    {
      id: 'c-casas-1',
      role: 'tomando-sol',
      name: 'Valen',
      zone: 'casas',
      x: 0.13,
      y: 0.88,
      vx: 0,
      vy: 0,
      color: '#facc15',
      hatColor: '#0ea5e9',
      quote: '12°C = verano patagónico.',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    {
      id: 'c-casas-2',
      role: 'mateando',
      name: 'Lucho',
      zone: 'casas',
      x: 0.25,
      y: 0.89,
      vx: 0.005,
      vy: 0,
      color: '#fb7185',
      hatColor: '#fef08a',
      quote: '¿Dulce o amargo?',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
    {
      id: 'c-casas-3',
      role: 'perro',
      name: 'Firulais',
      zone: 'casas',
      x: 0.41,
      y: 0.87,
      vx: 0.042,
      vy: 0.008,
      color: '#d97706',
      hatColor: '#fef3c7',
      quote: '¡Guau!',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    // El Arbolito (derecha-abajo) — gente viéndolo y sacando fotos
    {
      id: 'c-arbol-1',
      role: 'arbolito',
      name: 'Mili',
      zone: 'arbolito',
      x: 0.68,
      y: 0.86,
      vx: 0.006,
      vy: 0,
      color: '#22d3ee',
      hatColor: '#fde047',
      quote: '¡Sacame una foto acá!',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    {
      id: 'c-arbol-2',
      role: 'arbolito',
      name: 'Nico',
      zone: 'arbolito',
      x: 0.85,
      y: 0.85,
      vx: -0.006,
      vy: 0,
      color: '#f97316',
      hatColor: '#f8fafc',
      quote: 'Brilla re lindo de noche.',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
  ];
}

export function createCurisForZone(
  zone: CuriCharacter['zone']
): CuriCharacter[] {
  if (zone === 'parque') {
    return [
      {
        id: 'sv-parque-1',
        role: 'jugando',
        name: 'Tomi',
        zone: 'parque',
        x: 0.28,
        y: 0.8,
        vx: 0.032,
        vy: 0.004,
        color: '#f97316',
        hatColor: '#fde047',
        quote: '¡Golazo en el Parque!',
        hopOffset: 0,
        hopVel: 0,
        facing: 1,
      },
      {
        id: 'sv-parque-2',
        role: 'jugando',
        name: 'Mati',
        zone: 'parque',
        x: 0.56,
        y: 0.82,
        vx: -0.028,
        vy: 0.003,
        color: '#38bdf8',
        hatColor: '#f8fafc',
        quote: '¡Pasamela!',
        hopOffset: 0,
        hopVel: 0,
        facing: -1,
      },
      {
        id: 'sv-parque-3',
        role: 'barrilete',
        name: 'Cami',
        zone: 'parque',
        x: 0.72,
        y: 0.76,
        vx: 0.01,
        vy: 0,
        color: '#a78bfa',
        hatColor: '#fb7185',
        quote: '¡Vuela altísimo!',
        hopOffset: 0,
        hopVel: 0,
        facing: 1,
      },
      {
        id: 'sv-parque-4',
        role: 'perro',
        name: 'Firulais',
        zone: 'parque',
        x: 0.42,
        y: 0.84,
        vx: 0.038,
        vy: 0,
        color: '#d97706',
        hatColor: '#fef3c7',
        quote: '¡Guau!',
        hopOffset: 0,
        hopVel: 0,
        facing: 1,
      },
    ];
  }

  if (zone === 'ria') {
    return [
      {
        id: 'sv-ria-1',
        role: 'charlando',
        name: 'Sofi',
        zone: 'ria',
        x: 0.34,
        y: 0.79,
        vx: 0.008,
        vy: 0,
        color: '#34d399',
        hatColor: '#fde047',
        quote: '¿Viste la marea hoy?',
        hopOffset: 0,
        hopVel: 0,
        facing: 1,
      },
      {
        id: 'sv-ria-2',
        role: 'charlando',
        name: 'Fran',
        zone: 'ria',
        x: 0.44,
        y: 0.8,
        vx: -0.008,
        vy: 0,
        color: '#f43f5e',
        hatColor: '#f8fafc',
        quote: '¡Qué lindos colores!',
        hopOffset: 0,
        hopVel: 0,
        facing: -1,
      },
      {
        id: 'sv-ria-3',
        role: 'pinguino',
        name: 'Pingu',
        zone: 'ria',
        x: 0.68,
        y: 0.82,
        vx: -0.015,
        vy: 0.003,
        color: '#1e293b',
        hatColor: '#f97316',
        quote: 'Me perdí camino al faro.',
        hopOffset: 0,
        hopVel: 0,
        facing: -1,
      },
    ];
  }

  if (zone === 'casas') {
    return [
      {
        id: 'sv-casas-1',
        role: 'tomando-sol',
        name: 'Valen',
        zone: 'casas',
        x: 0.25,
        y: 0.81,
        vx: 0,
        vy: 0,
        color: '#facc15',
        hatColor: '#0ea5e9',
        quote: '12°C = verano patagónico.',
        hopOffset: 0,
        hopVel: 0,
        facing: 1,
      },
      {
        id: 'sv-casas-2',
        role: 'mateando',
        name: 'Lucho',
        zone: 'casas',
        x: 0.48,
        y: 0.82,
        vx: 0.006,
        vy: 0,
        color: '#fb7185',
        hatColor: '#fef08a',
        quote: '¿Dulce o amargo?',
        hopOffset: 0,
        hopVel: 0,
        facing: -1,
      },
      {
        id: 'sv-casas-3',
        role: 'perro',
        name: 'Firulais',
        zone: 'casas',
        x: 0.66,
        y: 0.83,
        vx: 0.036,
        vy: 0,
        color: '#d97706',
        hatColor: '#fef3c7',
        quote: '¡Guau!',
        hopOffset: 0,
        hopVel: 0,
        facing: 1,
      },
    ];
  }

  return [
    {
      id: 'sv-arbol-1',
      role: 'arbolito',
      name: 'Mili',
      zone: 'arbolito',
      x: 0.32,
      y: 0.8,
      vx: 0.007,
      vy: 0,
      color: '#22d3ee',
      hatColor: '#fde047',
      quote: '¡Sacame una foto acá!',
      hopOffset: 0,
      hopVel: 0,
      facing: 1,
    },
    {
      id: 'sv-arbol-2',
      role: 'arbolito',
      name: 'Nico',
      zone: 'arbolito',
      x: 0.52,
      y: 0.81,
      vx: -0.007,
      vy: 0,
      color: '#f97316',
      hatColor: '#f8fafc',
      quote: 'Brilla re lindo de noche.',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
    {
      id: 'sv-arbol-3',
      role: 'mateando',
      name: 'Luli',
      zone: 'arbolito',
      x: 0.72,
      y: 0.8,
      vx: 0.005,
      vy: 0,
      color: '#a78bfa',
      hatColor: '#fde047',
      quote: 'Un clásico de Gallegos.',
      hopOffset: 0,
      hopVel: 0,
      facing: -1,
    },
  ];
}

export function spawnCuri(
  role: CuriRole,
  x: number,
  y: number,
  idCounter: number,
  rng: () => number = Math.random
): CuriCharacter {
  const palette = PALETTES[idCounter % PALETTES.length];
  const zone: CuriCharacter['zone'] =
    x < 0.5 ? (y < 0.5 ? 'parque' : 'casas') : y < 0.5 ? 'ria' : 'arbolito';
  const speed = role === 'jugando' || role === 'perro' ? 0.04 : role === 'tomando-sol' ? 0 : 0.014;
  return {
    id: `c-spawn-${idCounter}`,
    role,
    name: ROLE_LABELS[role],
    zone,
    x: Math.max(0.06, Math.min(0.94, x)),
    y: Math.max(0.18, Math.min(0.9, y)),
    vx: (rng() > 0.5 ? 1 : -1) * speed,
    vy: (rng() - 0.5) * speed * 0.4,
    color: role === 'pinguino' ? '#1e293b' : role === 'perro' ? '#d97706' : palette.color,
    hatColor: role === 'pinguino' ? '#f97316' : palette.hatColor,
    quote: pickRandomQuote(role, rng),
    hopOffset: 0,
    hopVel: -160,
    facing: rng() > 0.5 ? 1 : -1,
  };
}

export function stepCuri(
  c: CuriCharacter,
  dt: number,
  windStrength: number,
  bounds: { minY: number; maxY: number } = { minY: 0.16, maxY: 0.9 }
): CuriCharacter {
  if (c.dragging) return c;

  let { x, y, vx, vy, hopOffset, hopVel, facing } = c;

  // Wind subtly pushes wandering characters
  const windPush = c.role === 'tomando-sol' ? 0 : windStrength * 0.00028;
  x += (vx + windPush) * dt;
  y += vy * dt;

  // Keep inside sandbox bounds
  if (x < 0.05) {
    x = 0.05;
    vx = Math.abs(vx);
  } else if (x > 0.95) {
    x = 0.95;
    vx = -Math.abs(vx);
  }
  if (y < bounds.minY) {
    y = bounds.minY;
    vy = Math.abs(vy);
  } else if (y > bounds.maxY) {
    y = bounds.maxY;
    vy = -Math.abs(vy);
  }

  if (Math.abs(vx) > 0.002) {
    facing = vx >= 0 ? 1 : -1;
  }

  // Spring hop physics
  hopOffset += hopVel * dt;
  hopVel += 520 * dt;
  if (hopOffset > 0) {
    hopOffset = 0;
    hopVel = 0;
  }

  return { ...c, x, y, vx, vy, hopOffset, hopVel, facing };
}
