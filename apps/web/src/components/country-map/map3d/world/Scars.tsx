import { useMemo } from 'react';
import type { Scar, ScarKind } from '@republica/game-engine';
import { Fire } from '../Fire.js';
import { Model } from '../Model.js';
import type { MapModelName, MapModels } from '../models.js';
import { ZoomGroup } from '../ZoomGroup.js';
import { cellSpot } from './cells.js';

type Triple = readonly [number, number, number];

interface ScarLook {
  props: readonly { model: MapModelName; at: Triple; turn: number; scale: number }[];
  flames?: readonly Triple[];
  smoke: number;
}

const ruins = { model: 'bomb_site', at: [0, 0, 0], turn: 0.4, scale: 1 } as const;
const cordon = [
  { model: 'barricade', at: [0.06, 0, 0.07], turn: 0.3, scale: 0.7 },
  { model: 'police_car', at: [-0.07, 0, 0.06], turn: 0.9, scale: 0.75 },
  { model: 'police_car', at: [0.075, 0, -0.04], turn: -1.1, scale: 0.75 },
] as const;

const LOOKS: Record<ScarKind, ScarLook> = {
  bomb: {
    props: [ruins],
    flames: [
      [0.01, 0.01, 0],
      [-0.02, 0.01, 0.015],
    ],
    smoke: 8,
  },
  strike: {
    props: [ruins],
    flames: [
      [0, 0.01, 0],
      [0.025, 0.01, -0.01],
      [-0.02, 0.01, 0.02],
    ],
    smoke: 10,
  },
  sabotage: { props: [cordon[0]], flames: [[0, 0.01, 0]], smoke: 7 },
  hostages: { props: cordon, smoke: 0 },
  cyber: { props: [cordon[1]], smoke: 0 },
  siege: {
    props: [{ model: 'siege_camp', at: [0, 0, 0.12], turn: 0, scale: 0.8 }],
    flames: [[0.05, 0.01, 0.1]],
    smoke: 5,
  },
};
const SCALE = 1.5;

function ScarMark({
  scar,
  models,
  reducedMotion,
}: {
  scar: Scar;
  models: MapModels;
  reducedMotion: boolean;
}) {
  const { props, flames, smoke } = LOOKS[scar.kind];
  const spot = useMemo(() => cellSpot(scar.cell), [scar.cell]);
  return (
    <ZoomGroup position={spot} base={SCALE} max={1}>
      {props.map(({ model, at, turn, scale }, index) => (
        <Model
          key={index}
          name={model}
          models={models}
          position={[...at]}
          rotation={[0, turn, 0]}
          scale={scale}
        />
      ))}
      {flames && (
        <Fire flames={flames} flameSize={0.22} puffs={smoke} rise={0.42} reducedMotion={reducedMotion} />
      )}
    </ZoomGroup>
  );
}

/** What attacks leave behind: rubble and smoke, police lines, the camp of a siege. */
export function Scars({
  scars,
  models,
  reducedMotion,
}: {
  scars: readonly Scar[];
  models: MapModels;
  reducedMotion: boolean;
}) {
  return scars.map((scar) => (
    <ScarMark key={`${scar.kind}-${scar.cell}`} scar={scar} models={models} reducedMotion={reducedMotion} />
  ));
}
