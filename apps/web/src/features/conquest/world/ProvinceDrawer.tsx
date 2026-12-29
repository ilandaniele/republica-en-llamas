import { useEffect } from 'react';
import { nearestProvince } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ProvincePicker } from '../../../components/country-map/map/ProvincePicker.js';
import { useConquestStore } from '../conquestStore.js';
import { ProvincePanel } from '../ProvincePanel.js';
import { useWorldStore } from './worldStore.js';

/** One province on a phone: which one, starting from where the player stands, how it is and what can be done there. */
export default function ProvinceDrawer({ game }: { game: ConquestState }) {
  const selected = useConquestStore((s) => s.selected);
  const select = useConquestStore((s) => s.select);
  const open = useWorldStore((s) => s.open);
  const { cell } = game.world!.hero;
  useEffect(() => {
    if (!selected) select(nearestProvince(cell));
  }, [selected, select, cell]);
  return (
    <div className="drawer-stack">
      <ProvincePicker selected={selected} onSelect={select} />
      {selected && <ProvincePanel game={game} id={selected} onClose={() => open(null)} />}
    </div>
  );
}
