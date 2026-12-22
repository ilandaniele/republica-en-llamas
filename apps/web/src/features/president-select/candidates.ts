import { isFree } from '@republica/game-engine';
import type { PortraitId } from '../../components/illustrations/PixelPortrait.js';

export interface Candidate {
  id: PortraitId;
  name: string;
  lastName: string;
}

const CANDIDATES: Candidate[] = [
  { id: 'nestor', name: 'Néstor', lastName: 'Kirchner' },
  { id: 'cristina', name: 'Cristina', lastName: 'Fernández de Kirchner' },
  { id: 'macri', name: 'Mauricio', lastName: 'Macri' },
  { id: 'del_cano', name: 'Nicolás', lastName: 'del Caño' },
  { id: 'ingeniero', name: 'Javier', lastName: 'Milei' },
  { id: 'populista', name: 'Sergio', lastName: 'Massa' },
  { id: 'kicillof', name: 'Axel', lastName: 'Kicillof' },
  { id: 'grabois', name: 'Juan', lastName: 'Grabois' },
  { id: 'tecnocrata', name: 'Patricia', lastName: 'Bullrich' },
  { id: 'izquierda', name: 'Myriam', lastName: 'Bregman' },
  { id: 'federal', name: 'Juan', lastName: 'Schiaretti' },
  { id: 'corporativo', name: 'Horacio', lastName: 'Larreta' },
];

export const candidateName = ({ name, lastName }: Candidate) => `${name} ${lastName}`;

/** Free candidates first, so a new player can start with any of the ones at the top. */
export const ROSTER = [...CANDIDATES].sort((a, b) => Number(isFree(b.id)) - Number(isFree(a.id)));
