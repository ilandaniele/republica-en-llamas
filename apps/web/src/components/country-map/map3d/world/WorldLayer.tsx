import { useEffect, useState } from 'react';
import type { MapPiece, MapWorld } from '../../world/mapWorld.js';
import { useMapModels } from '../models.js';
import type { ReliefUniforms } from '../relief.js';
import { Incoming } from './Incoming.js';
import { Zones } from './Zones.js';
import { Matters } from './Matters.js';
import { Orders } from './Orders.js';
import { Piece } from './Piece.js';
import { Ruins } from './Ruins.js';
import { Scars } from './Scars.js';
import { Scenes } from './Scenes.js';
import { Garrisons, Sites } from './Sites.js';
import { useReachTint } from './reachTint.js';
import { TownRing } from './TownRing.js';
import './worldMarks.css';

/** How long a beaten unit stays, for the blow that ends it to be seen. */
const LINGER_MS = 1600;
const NOBODY: readonly MapPiece[] = [];

/** The pieces that have just left the map. */
function useFallen(pieces: readonly MapPiece[]): readonly MapPiece[] {
  const [seen, setSeen] = useState(pieces);
  const [fallen, setFallen] = useState(NOBODY);
  if (seen !== pieces) {
    setSeen(pieces);
    const alive = new Set(pieces.map(({ id }) => id));
    const gone = seen.filter(({ id }) => !alive.has(id));
    if (gone.length) setFallen(gone);
  }
  useEffect(() => {
    if (!fallen.length) return;
    const timer = setTimeout(() => setFallen(NOBODY), LINGER_MS);
    return () => clearTimeout(timer);
  }, [fallen]);
  return fallen;
}

/** The living world over the 3D map: people, armies, places, orders and what they leave behind. */
export function WorldLayer({
  world,
  sizes,
  relief,
  reducedMotion,
}: {
  world: MapWorld;
  /** Weight of each province, which its capital grows with. */
  sizes: Readonly<Record<string, number>>;
  relief: ReliefUniforms;
  reducedMotion: boolean;
}) {
  const models = useMapModels();
  const fallen = useFallen(world.pieces);
  const picked = world.pieces.find(({ id }) => id === world.picked);
  useReachTint(relief, world.reach, picked?.cell ?? -1);
  return (
    <>
      <Garrisons garrisons={world.garrisons} />
      {world.pickedTown && <TownRing town={world.pickedTown} sizes={sizes} reducedMotion={reducedMotion} />}
      <Matters matters={world.matters} />
      <Zones zones={world.zones} />
      <Orders world={world} reducedMotion={reducedMotion} />
      {world.incoming && <Incoming target={world.incoming} reducedMotion={reducedMotion} />}
      {models && (
        <>
          <Sites sites={world.sites} models={models} />
          <Ruins ruins={world.ruins} models={models} />
          <Scars scars={world.scars} models={models} />
          {[
            ...world.pieces,
            ...fallen.filter(({ id }) => !world.pieces.some((piece) => piece.id === id)),
          ].map((piece) => (
            <Piece
              key={piece.id}
              piece={piece}
              isPicked={world.picked === piece.id}
              isWaiting={world.isCovered}
              models={models}
              reducedMotion={reducedMotion}
            />
          ))}
          {!reducedMotion && <Scenes world={world} models={models} />}
        </>
      )}
    </>
  );
}
