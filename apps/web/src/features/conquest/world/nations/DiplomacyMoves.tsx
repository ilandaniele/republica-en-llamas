import { useId, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { DIPLOMACY_COST, worldActionError } from '@republica/game-engine';
import type { ConquestState, Diplomacy, Treaty } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { EffectChips } from '../../EffectChips.js';
import { ConfirmOrder } from '../ConfirmOrder.js';
import { OrderButton } from '../OrderButton.js';
import { MOVE_ICONS, TREATY_ICONS, isOnTheBrink, moveMarks, sensibleMoves } from './moves.js';
import type { MoveTone } from './moves.js';
import './diplomacy.css';

function MoveTile({
  game,
  nation,
  move,
  isChosen,
  onChoose,
}: {
  game: ConquestState;
  nation: string;
  move: Diplomacy;
  isChosen: boolean;
  onChoose: (move: Diplomacy) => void;
}) {
  const { t } = useTranslation();
  const cost = DIPLOMACY_COST[move];
  const isBlocked = !!worldActionError(game, { type: 'diplomacy', nation, move });
  return (
    <li>
      <button
        type="button"
        className="nations-move"
        data-blocked={isBlocked}
        aria-pressed={isChosen}
        onClick={() => onChoose(move)}
      >
        <span className="nations-disc">
          <Icon name={MOVE_ICONS[move]} />
        </span>
        <span>{t(`conquest.world.move.${move}`)}</span>
        {(cost || isBlocked) && (
          <span className="nations-move-price">
            <Icon name={isBlocked ? 'lock' : 'coins'} />
            {isBlocked && <span className="sr-only">{t('conquest.world.move.blocked')}. </span>}
            {cost && <span aria-hidden="true">{cost}</span>}
            {cost && <span className="sr-only">{t('conquest.world.forces.price', { cost })}</span>}
          </span>
        )}
      </button>
    </li>
  );
}

function SignedTile({ treaty }: { treaty: Treaty }) {
  const { t } = useTranslation();
  return (
    <li className="nations-move" data-signed="true">
      <span className="nations-disc">
        <Icon name={TREATY_ICONS[treaty]} />
      </span>
      <span>{t(`conquest.world.nations.treaty.${treaty}`)}</span>
      <span className="nations-move-price">
        <Icon name="check" />
        {t('conquest.world.nations.signed')}
      </span>
    </li>
  );
}

/** The chosen move: what it does, what it changes and the button that makes it. */
function MoveOrder({
  game,
  nation,
  name,
  move,
  tone,
}: {
  game: ConquestState;
  nation: string;
  name: string;
  move: Diplomacy;
  tone: MoveTone;
}) {
  const { t } = useTranslation();
  const action = { type: 'diplomacy', nation, move } as const;
  const isHarsh = tone === 'hostile';
  const label = t(`conquest.world.diplomacy.${move}`);
  return (
    <div className="nations-move-order world-orders">
      <p>{t(`conquest.world.diplomacyHint.${move}`)}</p>
      <EffectChips marks={moveMarks(t, game, nation, move, tone)} />
      {isHarsh && isOnTheBrink(game, nation) ? (
        <ConfirmOrder
          game={game}
          action={action}
          question={t('conquest.world.nations.warQuestion', { nation: name })}
          confirm={t('conquest.world.nations.warConfirm')}
          cancel={t('conquest.world.nations.warCancel')}
        >
          {label}
        </ConfirmOrder>
      ) : (
        <OrderButton
          game={game}
          action={action}
          cost={DIPLOMACY_COST[move]}
          tone={isHarsh ? 'war' : 'primary'}
        >
          {label}
        </OrderButton>
      )}
    </div>
  );
}

/** Diplomacy as a bar of icons, group by group, with the order of the chosen one. */
export function DiplomacyMoves({
  game,
  nation,
  name,
}: {
  game: ConquestState;
  nation: string;
  name: string;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [wanted, setWanted] = useState<Diplomacy | null>(null);
  const groups = sensibleMoves(game, nation);
  const options = groups.flatMap(({ tone, moves }) => moves.map((move) => ({ move, tone })));
  const chosen = options.find(({ move }) => move === wanted) ?? options[0];
  if (!chosen) return null;
  return (
    <section className="nations-diplomacy" aria-label={t('conquest.world.nations.moves')}>
      <div className="nations-move-groups">
        {groups.map(({ tone, moves, signed }) => (
          <div
            key={tone}
            data-tone={tone}
            style={{ '--count': moves.length + signed.length } as CSSProperties}
          >
            <h4 id={`${id}-${tone}`}>{t(`conquest.world.move.group.${tone}`)}</h4>
            <ul aria-labelledby={`${id}-${tone}`}>
              {signed.map((treaty) => (
                <SignedTile key={treaty} treaty={treaty} />
              ))}
              {moves.map((move) => (
                <MoveTile
                  key={move}
                  game={game}
                  nation={nation}
                  move={move}
                  isChosen={move === chosen.move}
                  onChoose={setWanted}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
      <MoveOrder key={chosen.move} game={game} nation={nation} name={name} {...chosen} />
    </section>
  );
}
