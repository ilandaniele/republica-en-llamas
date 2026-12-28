import { useMemo, useState } from 'react';
import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { prefersReducedMotion } from '../../../../lib/reducedMotion.js';
import { Arcs } from './Arcs.js';
import { Earth } from './Earth.js';
import { GlobeLabels } from './GlobeLabels.js';
import type { GlobeLabel } from './GlobeLabels.js';
import { BUENOS_AIRES } from './globeMath.js';
import { GlobeRig } from './GlobeRig.js';
import type { GlobeRigHandle } from './GlobeRig.js';
import { MARKS, PIN_SHAPES } from '../../../../components/country-map/atlas/nationMarks.js';
import type { Mark } from '../../../../components/country-map/atlas/nationMarks.js';
import { Halo, Pins } from './Pins.js';
import type { Standing } from './standings.js';
import { useGlobePointer } from './useGlobePointer.js';

const HOME_PIN = [{ ...BUENOS_AIRES, power: 5 }];
const WAR_BEAT_SECONDS = 1.8;

function labelsFor(
  standings: readonly Standing[],
  home: string,
  selected: string | null,
  hovered: string | null,
): GlobeLabel[] {
  const pick = (id: string | null) => standings.filter((standing) => standing.id === id);
  const hot = standings.filter(({ mark, id }) => (mark === 'war' || mark === 'tense') && id !== selected);
  return [
    ...pick(selected).map((nation) => ({ ...nation, tone: 'open' as const, forced: true })),
    ...pick(hovered !== selected ? hovered : null).map((nation) => ({
      ...nation,
      tone: 'plain' as const,
      forced: true,
    })),
    ...hot
      .filter(({ id }) => id !== hovered)
      .map((nation) => ({ ...nation, tone: nation.mark as 'war' | 'tense', forced: false })),
  ]
    .map(({ id, lon, lat, name, tone, forced }): GlobeLabel => ({ id, lon, lat, text: name, tone, forced }))
    .concat({ id: 'home', ...BUENOS_AIRES, text: home, tone: 'home', forced: false });
}

export interface GlobeSceneProps {
  standings: readonly Standing[];
  selected: string | null;
  onPick: (id: string) => void;
}

export function GlobeScene({
  standings,
  selected,
  onPick,
  onReady,
  rig,
}: GlobeSceneProps & { onReady: () => void; rig: Ref<GlobeRigHandle> }) {
  const { t } = useTranslation();
  const [reducedMotion] = useState(prefersReducedMotion);
  const [hovered, setHovered] = useState<string | null>(null);
  const byMark = useMemo(
    () =>
      Object.fromEntries(MARKS.map((mark) => [mark, standings.filter((s) => s.mark === mark)])) as Record<
        Mark,
        Standing[]
      >,
    [standings],
  );
  const open = useMemo(() => standings.filter(({ id }) => id === selected), [standings, selected]);
  const focus = useMemo(
    () => standings.find(({ id }) => id === selected) ?? null,
    [selected], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const home = t('conquest.world.nations.home');
  const labels = useMemo(
    () => labelsFor(standings, home, selected, hovered),
    [standings, home, selected, hovered],
  );
  useGlobePointer({ standings, onPick, onHover: setHovered });

  return (
    <>
      <GlobeRig focus={focus} reducedMotion={reducedMotion} handle={rig} />
      <Earth onReady={onReady} />
      <Arcs places={byMark.treaty} color={PIN_SHAPES.treaty.color} />
      <Arcs places={byMark.tense} color={PIN_SHAPES.war.color} isDashed />
      <Arcs places={byMark.war} color={PIN_SHAPES.war.color} />
      {[...MARKS].reverse().map((mark, index) => (
        <Pins key={mark} kind={mark} pins={byMark[mark]} order={10 + index} />
      ))}
      <Pins kind="home" pins={HOME_PIN} order={16} />
      <Halo
        pins={byMark.war}
        color={PIN_SHAPES.war.color}
        pixels={reducedMotion ? 18 : 12}
        {...(!reducedMotion && { beat: WAR_BEAT_SECONDS })}
      />
      <Halo pins={open} color="#f3f5f9" pixels={16} />
      <GlobeLabels labels={labels} />
    </>
  );
}
