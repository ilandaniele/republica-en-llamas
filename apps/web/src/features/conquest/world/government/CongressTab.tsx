import { useTranslation } from 'react-i18next';
import { holdsPresidency } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { BenchTable } from './BenchTable.js';
import { BillList } from './BillList.js';
import { ChamberFloor } from './ChamberFloor.js';

export function CongressTab({
  game,
  isNewVote,
  onSent,
}: {
  game: ConquestState;
  isNewVote: boolean;
  onSent: () => void;
}) {
  const { t } = useTranslation();
  const isPresident = holdsPresidency(game);
  return (
    <div className="gov-congress">
      <div className="gov-chamber">
        <ChamberFloor game={game} isNew={isNewVote} />
        {isPresident && <BenchTable game={game} />}
      </div>
      {isPresident ? (
        <BillList game={game} onSent={onSent} />
      ) : (
        <div className="gov-follow">
          <p>{t(`conquest.world.government.${game.world!.chamber ? 'legislator' : 'follower'}`)}</p>
          <BenchTable game={game} />
        </div>
      )}
    </div>
  );
}
