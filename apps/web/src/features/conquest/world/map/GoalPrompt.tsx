import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ConquestState } from '@republica/game-engine';
import { useWorldStore } from '../worldStore.js';
import type { MapWorld } from '../../../../components/country-map/world/mapWorld.js';
import { GoalOrder } from './GoalOrder.js';
import './goalPrompt.css';

interface Spot {
  x: number;
  y: number;
}

/** Where the right button was last pressed; an order that comes from a list has no spot of its own. */
function useOrderSpot(): Spot | null {
  const [spot, setSpot] = useState<Spot | null>(null);
  useEffect(() => {
    const onOrder = ({ clientX: x, clientY: y }: MouseEvent) => setSpot({ x, y });
    const onClick = () => setSpot(null);
    window.addEventListener('contextmenu', onOrder, true);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('contextmenu', onOrder, true);
      window.removeEventListener('click', onClick, true);
    };
  }, []);
  return spot;
}

/** With a mouse, the question comes up right where the order was given. */
export function GoalPrompt({ game, map }: { game: ConquestState; map: MapWorld }) {
  const spot = useOrderSpot();
  const goal = useWorldStore((s) => s.goal);
  if (!map.goal || goal === null) return null;
  const unit = game.world!.units.find(({ id }) => id === map.picked);
  return (
    <div
      key={goal}
      className="goal-prompt"
      data-attack={map.goal.isAttack || undefined}
      style={spot ? ({ '--x': `${spot.x}px`, '--y': `${spot.y}px` } as CSSProperties) : undefined}
    >
      <GoalOrder game={game} unit={unit} cell={goal} />
    </div>
  );
}
