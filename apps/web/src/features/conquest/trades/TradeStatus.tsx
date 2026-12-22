import { useTranslation } from 'react-i18next';
import { SIGNATURES, hasSignature, strikeTurns, tradeUpkeep } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { provinceName } from '../labels.js';
import { SignatureAction } from './SignatureAction.js';

function classroomCount(game: ConquestState): number {
  return Object.values(game.life?.classrooms ?? {}).reduce((sum, count) => sum + count, 0);
}

/** What the player's trade has going on right now: its special action, a strike, study centres or fading fame. */
export function TradeStatus({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { path } = game.player;
  const strike = game.life?.strike;
  const classrooms = classroomCount(game);
  const { renown = 0 } = tradeUpkeep(game);
  return (
    <>
      {SIGNATURES[path] && !strike && (
        <p className="conquest-muted">
          {t(hasSignature(game) ? 'conquest.signature.where' : 'conquest.signature.locked', {
            action: t(`conquest.signature.${path}`),
          })}
        </p>
      )}
      {renown < 0 && <p className="conquest-muted">{t('conquest.path.fading', { renown })}</p>}
      {classrooms > 0 && <p className="conquest-muted">{t('conquest.classrooms', { count: classrooms })}</p>}
      {strike && (
        <>
          <p className="conquest-action-reason">
            {t('conquest.strike.running', {
              province: provinceName(strike.province),
              turns: strikeTurns(game),
            })}
          </p>
          <SignatureAction game={game} province={strike.province} />
        </>
      )}
    </>
  );
}
