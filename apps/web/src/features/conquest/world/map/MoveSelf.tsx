import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { PlaceList } from '../PlaceList.js';
import { destinations } from '../self/destinations.js';
import { cellName } from '../worldLabels.js';
import { showOnMap } from '../worldStore.js';

const SUGGESTED = 6;

/** Moves the player's own figure without having to find it on the map: where to, and how long it takes. */
export function MoveSelf({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const { cell, target: destination } = game.world!.hero;
  const isTravelling = destination !== undefined;
  const label = isTravelling ? 'changeDestination' : 'moveSelf';
  const places = useMemo(
    () =>
      destinations(game)
        .sort((a, b) => a.turns - b.turns)
        .slice(0, SUGGESTED),
    [game],
  );
  const toggle = () => {
    if (!isOpen) showOnMap('hero', cell);
    setOpen(!isOpen);
  };
  return (
    <div className="piece-move">
      <button
        type="button"
        className="conquest-button"
        data-tone={isOpen || isTravelling ? undefined : 'primary'}
        aria-expanded={isOpen}
        onClick={toggle}
      >
        {t(`conquest.world.ui.${isOpen ? 'cancel' : label}`)}
      </button>
      {isOpen && (
        <PlaceList
          onPick={(target) => showOnMap('hero', target, target)}
          places={places.map(({ kind, cell: target, turns }) => ({
            cell: target,
            turns,
            name: cellName(t, target),
            detail: t(`conquest.world.placeKind.${kind}`),
          }))}
        />
      )}
    </div>
  );
}
