import { useEffect, useRef } from 'react';
import type { ConquestState } from '@republica/game-engine';
import { GuideBox } from '../../ai/GuideBox.js';
import { useWorldStore } from '../worldStore.js';
import { ActionDeck } from './ActionDeck.js';

/** The actions on a phone; spending the last one gives the map back. */
export default function ActionsDrawer({ game }: { game: ConquestState }) {
  const open = useWorldStore((s) => s.open);
  const { actionPoints } = game;
  const pointsBefore = useRef(actionPoints);
  useEffect(() => {
    if (actionPoints === 0 && pointsBefore.current > 0) open(null);
    pointsBefore.current = actionPoints;
  }, [actionPoints, open]);
  return (
    <>
      <ActionDeck game={game} />
      <GuideBox game={game} />
    </>
  );
}
