import type { SwingLegislatorId } from '@republica/game-engine';

export interface SwingSen {
  id: SwingLegislatorId;
  titleKey: 'congress.senator' | 'congress.deputy';
  name: string;
  province: string;
  bloc: string;
}

export const SWING_POOL: SwingSen[] = [
  {
    id: 'urquiza',
    titleKey: 'congress.senator',
    name: 'Roberto Urquiza',
    province: 'Chaco',
    bloc: 'Interbloque Federal',
  },
  {
    id: 'ferreyra',
    titleKey: 'congress.deputy',
    name: 'Graciela Ferreyra',
    province: 'Salta',
    bloc: 'Movimiento Popular',
  },
  {
    id: 'dominguez',
    titleKey: 'congress.senator',
    name: 'Carlos Domínguez',
    province: 'Entre Ríos',
    bloc: 'Federal Productivo',
  },
  {
    id: 'paz',
    titleKey: 'congress.deputy',
    name: 'Valeria Paz',
    province: 'Neuquén',
    bloc: 'MPN',
  },
  {
    id: 'villegas',
    titleKey: 'congress.senator',
    name: 'Matías Villegas',
    province: 'Tucumán',
    bloc: 'PJ Federal',
  },
  {
    id: 'rios',
    titleKey: 'congress.deputy',
    name: 'Adriana Ríos',
    province: 'Corrientes',
    bloc: 'Encuentro Liberal',
  },
  {
    id: 'medina',
    titleKey: 'congress.senator',
    name: 'Jorge Medina',
    province: 'San Juan',
    bloc: 'Productivos del Centro',
  },
  {
    id: 'torres',
    titleKey: 'congress.deputy',
    name: 'Claudia Torres',
    province: 'Tierra del Fuego',
    bloc: 'Fuerza Fueguina',
  },
  {
    id: 'blanco',
    titleKey: 'congress.senator',
    name: 'Ricardo Blanco',
    province: 'La Rioja',
    bloc: 'PJ Riojano',
  },
  {
    id: 'caceres',
    titleKey: 'congress.deputy',
    name: 'Marta Cáceres',
    province: 'Misiones',
    bloc: 'Renovación Misionera',
  },
];
