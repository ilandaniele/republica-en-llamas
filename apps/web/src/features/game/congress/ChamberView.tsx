import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { chamberBlocs } from '@republica/game-engine';
import type { ChamberTally, GameState } from '@republica/game-engine';
import { computeSeats, seatStatuses } from './computeSeats.js';
import { Hemicycle } from './Hemicycle.js';

export function ChamberView({
  chambers,
  congress,
}: {
  chambers: ChamberTally[];
  congress: GameState['congress'];
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(0);
  const tally = chambers[selected] ?? chambers[0];
  const seats = useMemo(
    () => (tally ? computeSeats(chamberBlocs(congress, tally.chamber), tally.chamber) : []),
    [congress, tally],
  );
  const statuses = useMemo(() => seatStatuses(seats, tally), [seats, tally]);
  if (!tally) return null;
  return (
    <div className="space-y-2">
      {chambers.length > 1 && (
        <div role="tablist" className="flex gap-2">
          {chambers.map((chamber, index) => (
            <button
              key={chamber.chamber}
              role="tab"
              aria-selected={index === selected}
              onClick={() => setSelected(index)}
              className={`flex-1 rounded border px-3 py-1 font-mono text-xs uppercase ${
                index === selected
                  ? 'border-gold-500 bg-navy-700 text-gold-300'
                  : 'border-navy-600 bg-navy-800 text-smoke-400 hover:bg-navy-700'
              }`}
            >
              {t(`congress.chamber.${chamber.chamber}`)}
            </button>
          ))}
        </div>
      )}
      <Hemicycle
        chamber={tally.chamber}
        seats={seats}
        seatVotes={statuses}
        required={tally.required}
        live={false}
      />
    </div>
  );
}
