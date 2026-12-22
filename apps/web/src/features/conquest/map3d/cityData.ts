import type { Point } from '../map/rings.js';

export interface CityData {
  name: string;
  /** Name in English, where it differs. */
  en?: string;
  at: Point;
  /** From 0 to 1, like the provinces' weight: how many buildings it has and from how far its name shows. */
  size: number;
  /** National capitals are named from further away. */
  capital?: true;
  /** Argentine cities only. */
  province?: string;
}

/** Large Argentine cities that are not provincial capitals. */
export const ARGENTINE_CITIES: readonly (CityData & { province: string })[] = [
  { name: 'Rosario', province: '82', at: [-60.65, -32.95], size: 0.7 },
  { name: 'Mar del Plata', province: '06', at: [-57.55, -38.0], size: 0.55 },
  { name: 'Bahía Blanca', province: '06', at: [-62.27, -38.72], size: 0.4 },
  { name: 'Río Cuarto', province: '14', at: [-64.35, -33.12], size: 0.3 },
  { name: 'Villa María', province: '14', at: [-63.24, -32.41], size: 0.2 },
  { name: 'Tandil', province: '06', at: [-59.13, -37.32], size: 0.2 },
  { name: 'San Rafael', province: '50', at: [-68.33, -34.62], size: 0.2 },
  { name: 'Bariloche', province: '62', at: [-71.31, -41.13], size: 0.25 },
  { name: 'Comodoro Rivadavia', province: '26', at: [-67.48, -45.86], size: 0.3 },
  { name: 'Puerto Madryn', province: '26', at: [-65.04, -42.77], size: 0.2 },
  { name: 'Trelew', province: '26', at: [-65.3, -43.25], size: 0.2 },
  { name: 'Concordia', province: '30', at: [-58.02, -31.39], size: 0.2 },
  { name: 'San Nicolás', province: '06', at: [-60.22, -33.33], size: 0.2 },
  { name: 'Junín', province: '06', at: [-60.95, -34.59], size: 0.15 },
  { name: 'Olavarría', province: '06', at: [-60.32, -36.89], size: 0.15 },
  { name: 'Pergamino', province: '06', at: [-60.57, -33.89], size: 0.15 },
  { name: 'Reconquista', province: '82', at: [-59.65, -29.15], size: 0.12 },
  { name: 'Oberá', province: '54', at: [-55.12, -27.49], size: 0.12 },
  { name: 'General Roca', province: '62', at: [-67.58, -39.03], size: 0.15 },
  { name: 'Río Grande', province: '94', at: [-67.7, -53.79], size: 0.15 },
  { name: 'Caleta Olivia', province: '78', at: [-67.53, -46.44], size: 0.12 },
  { name: 'Tartagal', province: '66', at: [-63.8, -22.52], size: 0.1 },
  { name: 'San Francisco', province: '14', at: [-62.08, -31.43], size: 0.12 },
  { name: 'Zárate', province: '06', at: [-59.03, -34.1], size: 0.12 },
];

/** Main cities of the other countries, so the continent around Argentina is lived in. */
export const NEIGHBOUR_CITIES: readonly CityData[] = [
  { name: 'Santiago', at: [-70.65, -33.45], size: 0.9, capital: true },
  { name: 'Valparaíso', at: [-71.4, -33.1], size: 0.35 },
  { name: 'Concepción', at: [-72.9, -36.8], size: 0.35 },
  { name: 'Temuco', at: [-72.6, -38.7], size: 0.2 },
  { name: 'Puerto Montt', at: [-72.9, -41.45], size: 0.2 },
  { name: 'Punta Arenas', at: [-70.9, -53.15], size: 0.15 },
  { name: 'Antofagasta', at: [-70.35, -23.65], size: 0.25 },
  { name: 'Iquique', at: [-70.1, -20.25], size: 0.15 },
  { name: 'Montevideo', at: [-56.15, -34.85], size: 0.7, capital: true },
  { name: 'Punta del Este', at: [-54.95, -34.95], size: 0.15 },
  { name: 'Salto', at: [-57.95, -31.4], size: 0.15 },
  { name: 'Asunción', at: [-57.6, -25.3], size: 0.55, capital: true },
  { name: 'Ciudad del Este', at: [-54.6, -25.5], size: 0.25 },
  { name: 'Encarnación', at: [-55.9, -27.35], size: 0.15 },
  { name: 'La Paz', at: [-68.15, -16.5], size: 0.6, capital: true },
  { name: 'Santa Cruz', at: [-63.2, -17.8], size: 0.5 },
  { name: 'Cochabamba', at: [-66.16, -17.39], size: 0.3 },
  { name: 'Sucre', at: [-65.25, -19.05], size: 0.2 },
  { name: 'Tarija', at: [-64.7, -21.55], size: 0.15 },
  { name: 'Potosí', at: [-65.75, -19.6], size: 0.15 },
  { name: 'São Paulo', at: [-46.65, -23.55], size: 1 },
  { name: 'Río de Janeiro', en: 'Rio de Janeiro', at: [-43.2, -22.9], size: 0.9 },
  { name: 'Curitiba', at: [-49.25, -25.45], size: 0.45 },
  { name: 'Florianópolis', at: [-48.55, -27.6], size: 0.3 },
  { name: 'Porto Alegre', at: [-51.2, -30.05], size: 0.55 },
  { name: 'Campo Grande', at: [-54.6, -20.45], size: 0.3 },
  { name: 'Brasilia', en: 'Brasília', at: [-47.9, -15.8], size: 0.75, capital: true },
  { name: 'Belo Horizonte', at: [-43.94, -19.92], size: 0.6 },
  { name: 'Goiânia', at: [-49.25, -16.68], size: 0.35 },
  { name: 'Cuiabá', at: [-56.1, -15.6], size: 0.25 },
  { name: 'Salvador', at: [-38.5, -12.97], size: 0.6 },
  { name: 'Recife', at: [-34.95, -8.05], size: 0.55 },
  { name: 'Fortaleza', at: [-38.53, -3.78], size: 0.55 },
  { name: 'São Luís', at: [-44.3, -2.55], size: 0.25 },
  { name: 'Belém', at: [-48.45, -1.45], size: 0.4 },
  { name: 'Manaos', en: 'Manaus', at: [-60.02, -3.1], size: 0.45 },
  { name: 'Porto Velho', at: [-63.9, -8.76], size: 0.2 },
  { name: 'Lima', at: [-77.0, -12.05], size: 0.95, capital: true },
  { name: 'Arequipa', at: [-71.54, -16.4], size: 0.35 },
  { name: 'Cusco', at: [-71.97, -13.53], size: 0.25 },
  { name: 'Trujillo', at: [-79.0, -8.11], size: 0.3 },
  { name: 'Iquitos', at: [-73.25, -3.75], size: 0.2 },
  { name: 'Quito', at: [-78.5, -0.2], size: 0.6, capital: true },
  { name: 'Guayaquil', at: [-79.9, -2.17], size: 0.6 },
  { name: 'Bogotá', at: [-74.08, 4.65], size: 0.95, capital: true },
  { name: 'Medellín', at: [-75.57, 6.25], size: 0.6 },
  { name: 'Cali', at: [-76.53, 3.44], size: 0.5 },
  { name: 'Barranquilla', at: [-74.8, 10.95], size: 0.45 },
  { name: 'Caracas', at: [-66.9, 10.45], size: 0.75, capital: true },
  { name: 'Maracaibo', at: [-71.65, 10.65], size: 0.5 },
  { name: 'Ciudad Guayana', at: [-62.7, 8.3], size: 0.25 },
  { name: 'Georgetown', at: [-58.16, 6.75], size: 0.3, capital: true },
  { name: 'Paramaribo', at: [-55.17, 5.8], size: 0.25, capital: true },
  { name: 'Cayena', en: 'Cayenne', at: [-52.33, 4.9], size: 0.2, capital: true },
];
