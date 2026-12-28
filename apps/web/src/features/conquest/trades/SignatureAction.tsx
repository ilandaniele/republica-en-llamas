import { useTranslation } from 'react-i18next';
import { SIGNATURES, hasSignature } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { EffectChips } from '../EffectChips.js';
import { effectMarks } from '../labels.js';

/** The action only the player's trade has, in one province, with its effects and its risk. */
export function SignatureAction({ game, province }: { game: ConquestState; province: string }) {
  const { t } = useTranslation();
  const { path } = game.player;
  const signature = SIGNATURES[path];
  if (!signature || !game.life || !hasSignature(game)) return null;
  const { effect, risk } = signature.preview(game, province);
  const isLifting = game.life.strike?.province === province;
  const key = `conquest.signature.${path}`;
  return (
    <ActionButton game={game} action={{ type: 'signature', province }}>
      {t(isLifting ? `${key}.lift` : key)}
      <EffectChips marks={effectMarks(t, effect)} />
      {risk !== undefined && (
        <small className="conquest-action-effects">
          {t(`conquest.signature.risk.${path}`, { chance: Math.round(risk * 100) })}
        </small>
      )}
      <small className="conquest-action-effects">
        {t(isLifting ? `${key}.liftHint` : `${key}.hint`, { cooldown: signature.cooldown })}
      </small>
    </ActionButton>
  );
}
