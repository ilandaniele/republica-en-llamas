import type { AiPartyId } from '../constants.js';

/** Fictional politicians: none of them is, or stands for, a real person. */
const PARTY_FIGURES: Record<AiPartyId, readonly string[]> = {
  libertarios: ['Gastón Iriarte', 'Delfina Arrieta', 'Ulises Ferrando', 'Milagros Quintana'],
  pj: ['Rosaura Medrano', 'Evaristo Luna Vera', 'Nélida Cardozo', 'Rufino Galarza'],
  ucr: ['Octavio Lezcano', 'Clara Ibarguren', 'Hilario Soria Paz', 'Amalia Rebagliatti'],
  pro: ['Bautista Echenique', 'Renata Villalonga', 'Joaquín Olazábal', 'Pilar Goyeneche'],
  izquierda: ['Lautaro Quispe', 'Marisol Benavente', 'Dardo Figueredo', 'Jacinta Roldán'],
  provinciales: ['Fermín Tolaba', 'Aurelia Choque', 'Próspero Nahuelpán', 'Eulogia Barrientos'],
};

const LOCAL_FIGURES = [
  'Ramona Escudero',
  'Belisario Ponce',
  'Graciela Antiñir',
  'Wenceslao Ojeda',
  'Yolanda Mercau',
  'Teófilo Cisneros',
  'Irma Guanuco',
  'Saturnino Vallejos',
] as const;

function pickOther(names: readonly string[], taken: readonly string[], roll: number): string {
  const free = names.filter((name) => !taken.includes(name));
  const pool = free.length ? free : names;
  return pool[Math.floor(roll * pool.length)]!;
}

/** A candidate of a party, never the same one twice in a row. */
export function partyFigure(party: AiPartyId, roll: number, previous?: string): string {
  return pickOther(PARTY_FIGURES[party], previous ? [previous] : [], roll);
}

/** Someone from the player's own party: a candidate for governor or an internal rival. */
export function localFigure(roll: number, taken: readonly string[] = []): string {
  return pickOther(LOCAL_FIGURES, taken, roll);
}
