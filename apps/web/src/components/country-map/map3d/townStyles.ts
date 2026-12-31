import type { MapModelName } from './models.js';
import { TOWN_HOME } from './regions.js';
import type { Region } from './regions.js';
import type { TownShape } from './townLayout.js';

export type FacadeTone = keyof typeof FACADE_TONES;

/** Colours multiplied into the light walls of the models: what gives each town its own light. */
export const FACADE_TONES = {
  mixed: ['#ffffff', '#fbf3e6', '#f6e6d8', '#eef3f7', '#f5eee2', '#e8ebed', '#f8e9e1'],
  white: ['#ffffff', '#fdfcf8', '#f4f7f8', '#ffffff', '#f8f4ea'],
  ochre: ['#f7dfb8', '#efd0a6', '#fbeed6', '#e9bf9a', '#f5e2c4'],
  brick: ['#f0cdb9', '#fbeee2', '#e6b9a2', '#f4dccb', '#ead6c8'],
  slate: ['#dfe6ec', '#cfd8df', '#eef1f2', '#d9dcd6', '#c9d3da'],
  tropical: ['#fde6c8', '#dff0e6', '#fbd9cf', '#d9e8f2', '#fff6dc'],
} as const;

/** What a town is made of. */
export interface TownStyle extends TownShape {
  statehouse: MapModelName;
  church: MapModelName;
  plaza: MapModelName;
  /** What the town is known for, on its main square. */
  sights: readonly MapModelName[];
  stadiums: readonly MapModelName[];
  downtown: readonly MapModelName[];
  apartments: readonly MapModelName[];
  /** Share of the town that is apartment blocks. */
  apartmentShare: number;
  homes: readonly MapModelName[];
  /** Parks and stations, between the centre and the homes. */
  middle: readonly MapModelName[];
  /** Works and estates on the last blocks. */
  edge: readonly MapModelName[];
  suburbs: readonly MapModelName[];
  facades: FacadeTone;
}

const DEGREE = Math.PI / 180;
const tilted = (degrees: number, stretch = 1.15) => ({ turn: degrees * DEGREE, stretch });

const COLONIAL = {
  statehouse: 'statehouse_colonial',
  church: 'church_colonial',
  plaza: 'plaza_dry',
  facades: 'ochre',
} as const;
const YOUNG = { statehouse: 'statehouse_modern', church: 'church_modern', plaza: 'plaza_round' } as const;
const FINANCIAL = ['skyscraper', 'tower', 'tower_slab', 'tower_brick'] as const;

/** What is particular to each city; the rest follows from its region and its name. */
const KNOWN: Record<string, Partial<TownStyle>> = {
  'Buenos Aires': {
    ...tilted(0, 1.1),
    downtown: FINANCIAL,
    apartments: ['apartment_old', 'apartment', 'apartment_modern'],
    apartmentShare: 0.45,
    stadiums: ['stadium', 'stadium_oval'],
    middle: ['park', 'station'],
    facades: 'mixed',
  },
  'La Plata': {
    ...tilted(45, 1),
    church: 'church_gothic',
    plaza: 'plaza_round',
    stadiums: ['stadium_domes'],
    middle: ['park'],
    facades: 'white',
  },
  Córdoba: {
    ...tilted(-14, 1.2),
    church: 'church',
    sights: ['city_arch'],
    stadiums: ['stadium_oval_sky'],
    downtown: ['tower_brick', 'tower_slab'],
    middle: ['park'],
    edge: ['factory', 'monoblock'],
    facades: 'brick',
  },
  Rosario: {
    ...tilted(-28, 1.4),
    sights: ['flag_monument'],
    stadiums: ['stadium_stands'],
    downtown: ['tower_brick', 'tower', 'tower_brick'],
    apartments: ['apartment_old', 'apartment_modern'],
    middle: ['park', 'station'],
    facades: 'white',
  },
  Mendoza: {
    ...tilted(8, 1.1),
    ...YOUNG,
    sights: ['glory_hill'],
    stadiums: ['stadium_oval_sky'],
    middle: ['park', 'park'],
    downtown: ['tower_slab'],
    facades: 'brick',
  },
  'Santa Fe': {
    ...tilted(-12, 1.45),
    church: 'church_colonial',
    sights: ['hanging_bridge'],
    stadiums: ['stadium_stands'],
    middle: ['station'],
    facades: 'mixed',
  },
  Tucumán: {
    ...tilted(24, 1.05),
    plaza: 'plaza_round',
    sights: ['independence_house'],
    stadiums: ['stadium_stands'],
    edge: ['factory'],
    facades: 'tropical',
  },
  Salta: { ...COLONIAL, ...tilted(-7, 1.35), stadiums: ['stadium_stands'], middle: ['station'] },
  Jujuy: { ...COLONIAL, ...tilted(33, 1.6), statehouse: 'statehouse', stadiums: ['stadium_stands'] },
  Catamarca: { ...COLONIAL, ...tilted(-20, 1.2), church: 'church', facades: 'brick' },
  'La Rioja': { ...COLONIAL, ...tilted(18, 1.1) },
  'Santiago del Estero': {
    ...COLONIAL,
    ...tilted(-40, 1.3),
    church: 'church',
    stadiums: ['stadium_roofed'],
    downtown: ['tower_slab'],
  },
  'San Juan': {
    ...YOUNG,
    ...tilted(4, 1.05),
    stadiums: ['stadium_roofed'],
    middle: ['park'],
    facades: 'white',
  },
  'San Luis': { ...YOUNG, ...tilted(-31, 1.25), church: 'church', edge: ['factory'], facades: 'ochre' },
  Neuquén: {
    ...YOUNG,
    ...tilted(-9, 1.5),
    downtown: ['tower_brick', 'tower_slab'],
    apartments: ['apartment_modern', 'monoblock'],
    edge: ['refinery'],
    facades: 'slate',
  },
  'Santa Rosa': { ...YOUNG, ...tilted(16, 1.1), middle: ['park'], facades: 'white' },
  Ushuaia: { ...YOUNG, ...tilted(-22, 1.9), sights: ['lighthouse'], facades: 'tropical' },
  'Río Gallegos': { ...tilted(38, 1.2), edge: ['refinery'], facades: 'slate' },
  Corrientes: {
    ...tilted(-35, 1.4),
    church: 'church_colonial',
    sights: ['hanging_bridge'],
    downtown: ['tower_brick'],
    facades: 'tropical',
  },
  Resistencia: { ...YOUNG, ...tilted(45, 1), stadiums: ['stadium_stands'], facades: 'brick' },
  Paraná: { ...tilted(20, 1.3), middle: ['park', 'station'], facades: 'mixed' },
  Posadas: { ...tilted(-15, 1.35), downtown: ['tower_brick'], church: 'church_gothic', facades: 'tropical' },
  'Mar del Plata': {
    ...tilted(36, 1.5),
    church: 'church_gothic',
    sights: ['casino'],
    stadiums: ['stadium_oval'],
    downtown: ['tower_slab', 'tower_brick'],
    apartments: ['apartment_modern', 'apartment'],
    apartmentShare: 0.4,
    facades: 'white',
  },
  'Bahía Blanca': {
    ...tilted(-38, 1.2),
    stadiums: ['stadium_stands'],
    middle: ['station'],
    edge: ['refinery', 'factory'],
  },
  Bariloche: { ...tilted(-10, 1.9), church: 'church_gothic', sights: ['civic_centre'], facades: 'slate' },
  'Comodoro Rivadavia': { ...YOUNG, ...tilted(28, 1.6), edge: ['refinery', 'monoblock'], facades: 'slate' },
  'San Nicolás': { ...tilted(-30, 1.3), edge: ['factory', 'factory'] },
  Zárate: { ...tilted(-24, 1.2), sights: ['hanging_bridge'], edge: ['factory'] },
  Olavarría: { ...tilted(41, 1.1), edge: ['factory'], facades: 'slate' },
  Junín: { ...tilted(12, 1.1), middle: ['station'] },
  Tandil: { ...tilted(-42, 1.2), middle: ['park'], church: 'church' },
  Santiago: {
    ...tilted(-18, 1.3),
    downtown: FINANCIAL,
    stadiums: ['stadium_oval'],
    church: 'church',
    middle: ['park', 'station'],
    facades: 'mixed',
  },
  Montevideo: {
    ...tilted(14, 1.5),
    sights: ['harbour_tower'],
    stadiums: ['stadium_oval_sky'],
    apartments: ['apartment_old', 'apartment'],
    facades: 'white',
  },
  'Punta del Este': {
    ...tilted(-30, 1.7),
    sights: ['lighthouse'],
    downtown: ['tower_brick'],
    facades: 'white',
  },
  'São Paulo': {
    ...tilted(27, 1.2),
    downtown: ['skyscraper', 'tower_slab', 'tower'],
    church: 'church_gothic',
    stadiums: ['stadium_roofed'],
    apartmentShare: 0.45,
  },
  'Río de Janeiro': {
    ...tilted(-16, 1.7),
    sights: ['statue_hill'],
    stadiums: ['stadium_roofed'],
    downtown: ['tower_slab', 'tower'],
    facades: 'tropical',
  },
  Brasilia: {
    ...YOUNG,
    ...tilted(20, 1.8),
    sights: ['twin_congress'],
    stadiums: ['stadium_roofed'],
    facades: 'white',
  },
  Lima: {
    ...tilted(-33, 1.3),
    church: 'church_colonial',
    plaza: 'plaza_dry',
    stadiums: ['stadium_roofed'],
    facades: 'ochre',
  },
  Cusco: { ...COLONIAL, ...tilted(29, 1.4), facades: 'brick' },
  Potosí: { ...COLONIAL, ...tilted(-26, 1.2) },
  Sucre: { ...COLONIAL, ...tilted(11, 1.1), facades: 'white' },
  'La Paz': {
    ...COLONIAL,
    ...tilted(-44, 1.6),
    downtown: ['tower_slab', 'tower_brick'],
    stadiums: ['stadium_oval_sky'],
    facades: 'brick',
  },
  Asunción: { ...tilted(35, 1.2), church: 'church_colonial', stadiums: ['stadium'], facades: 'tropical' },
  Bogotá: {
    ...tilted(9, 1.6),
    downtown: ['skyscraper', 'tower_brick'],
    church: 'church_colonial',
    facades: 'brick',
  },
  Quito: { ...tilted(-37, 1.9), church: 'church_gothic', plaza: 'plaza_dry', facades: 'white' },
  Salvador: { ...tilted(40, 1.4), church: 'church_colonial', sights: ['lighthouse'], facades: 'tropical' },
};

const REGIONAL: Record<Region, { facades: readonly FacadeTone[]; churches: readonly MapModelName[] }> = {
  pampa: { facades: ['mixed', 'white', 'brick'], churches: ['church', 'church_gothic', 'church_modern'] },
  northwest: { facades: ['ochre', 'brick'], churches: ['church_colonial', 'church'] },
  northeast: { facades: ['tropical', 'mixed'], churches: ['church', 'church_colonial', 'church_modern'] },
  patagonia: { facades: ['slate', 'white', 'tropical'], churches: ['church_modern', 'church'] },
};
const PLAZAS = ['plaza', 'plaza_round'] as const;
const STADIUMS = [
  'stadium_stands',
  'stadium_oval',
  'stadium_oval_sky',
  'stadium_stands',
  'stadium_roofed',
] as const;
const DOWNTOWNS = [
  ['tower_slab', 'tower'],
  ['tower_brick', 'tower_slab'],
  ['tower', 'tower_brick'],
] as const;
const APARTMENTS = [
  ['apartment', 'apartment_modern'],
  ['apartment_old', 'apartment'],
  ['apartment_modern', 'monoblock'],
] as const;
const MIDDLES = [['park'], ['station'], [], ['park']] as const;
const EDGES = [['factory'], [], ['monoblock'], [], ['factory', 'monoblock']] as const;
/** Farthest a grid is turned from the compass, and longest a town grows, when nothing better is known. */
const MAX_TURN = 44;
const MAX_STRETCH = 0.6;
/** Only these many towers earn a town a stadium of its own when it is not known for one. */
const STADIUM_TOWERS = 2;

const seedOf = (name: string) =>
  [...name].reduce((seed, letter) => (seed * 31 + letter.codePointAt(0)!) % 100_003, 7);

/** How a town is laid out and what it is built with: always the same for the same name. */
export function townStyle(name: string, region: Region, towers: number): TownStyle {
  const seed = seedOf(name);
  /** One of the options, a different one for each `trait`. */
  const pick = <T>(options: readonly T[], trait: number) =>
    options[Math.floor(seed / (trait * 7 + 1)) % options.length]!;
  const { facades, churches } = REGIONAL[region];
  const home = TOWN_HOME[region];
  return {
    turn: ((seed % (MAX_TURN * 2)) - MAX_TURN) * DEGREE,
    stretch: 1 + ((seed % 17) / 17) * MAX_STRETCH,
    seed,
    statehouse: 'statehouse',
    church: pick(churches, 1),
    plaza: region === 'northwest' ? 'plaza_dry' : pick(PLAZAS, 2),
    sights: [],
    stadiums: towers >= STADIUM_TOWERS ? [pick(STADIUMS, 3)] : [],
    downtown: pick(DOWNTOWNS, 4),
    apartments: pick(APARTMENTS, 5),
    apartmentShare: 0.12 + (seed % 5) * 0.05,
    homes: seed % 2 ? [home, home, 'house'] : [home, 'house'],
    middle: pick(MIDDLES, 6),
    edge: region === 'pampa' && towers === 0 && seed % 3 === 0 ? ['water_tower'] : pick(EDGES, 7),
    suburbs: region === 'patagonia' ? ['suburb'] : ['suburb', 'quinta', 'suburb'],
    facades: pick(facades, 8),
    ...KNOWN[name],
  };
}
