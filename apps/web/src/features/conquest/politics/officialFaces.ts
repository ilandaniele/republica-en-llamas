import type { Official } from '@republica/game-engine';

/** Portraits of nobody in particular, for the people who hold office. */
const FACES = {
  f: ['personaje_governor', 'personaje_teacher', 'char_embajador_normal', 'char_empresaria_normal'],
  m: [
    'personaje_mayor',
    'personaje_deputy',
    'personaje_tycoon',
    'personaje_union_leader',
    'personaje_doctor',
  ],
} as const;

/** A face for each official: always the same for the same person, and never one already on the card. */
export function facesOf(officials: readonly Official[], ownFace: string): string[] {
  return officials.reduce<string[]>((faces, { isYou, look: { gender, roll } }) => {
    if (isYou) return [...faces, ownFace];
    const free = FACES[gender].filter((face) => face !== ownFace && !faces.includes(face));
    return [...faces, free[roll % free.length]!];
  }, []);
}
