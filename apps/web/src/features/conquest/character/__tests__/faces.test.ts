import { expect, it } from 'vitest';
import manifest from '../../../../assets/image-manifest.json';
import { CAST } from '../cast.js';
import { faceImage } from '../faces.js';

it('has a picture for everybody the player can be', () => {
  const faceless = CAST.filter(({ id, era }) => {
    const face = faceImage(era ? { scenarioId: era.id } : { character: id });
    return !(face in manifest);
  });
  expect(faceless.map(({ id }) => id)).toEqual([]);
});
