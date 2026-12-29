import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_STRENGTH, UNIT_PROFILES, commandsUnit, garrisonable, isInside } from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { HeroFace } from '../../character/HeroFace.js';
import type { MapPiece, MapWorld } from '../../../../components/country-map/world/mapWorld.js';
import { useConquestStore } from '../../conquestStore.js';
import { useIsDesk } from '../../layout.js';
import { GuideBox } from '../../ai/GuideBox.js';
import { ActionDeck } from '../actions/ActionDeck.js';
import { ActionDots } from '../actions/ActionDots.js';
import { OrderButton } from '../OrderButton.js';
import { unitKit } from '../unitNames.js';
import { cellName, worldErrorText } from '../worldLabels.js';
import { showOnMap, useWorldStore } from '../worldStore.js';
import { goalOf, moveOrder } from './orders.js';
import { TripBlock } from './TripBlock.js';
import '../orders.css';
import './pieceBar.css';

function Gauge({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="piece-gauge">
      <span>{label}</span>
      <span
        className="piece-gauge-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <span style={{ transform: `scaleX(${Math.min(1, value / max)})` }} />
      </span>
      <strong>{Math.round((value / max) * 100)}%</strong>
    </div>
  );
}

/** Where the piece would go, how long it takes or what the fight looks like, and the button that sends it. */
function GoalOrder({ game, unit, cell }: { game: ConquestState; unit: FieldUnit | undefined; cell: number }) {
  const { t } = useTranslation();
  const command = useConquestStore((s) => s.command);
  const aim = useWorldStore((s) => s.aim);
  const lookAt = useWorldStore((s) => s.lookAt);
  const { error, isAttack, label, route } = goalOf(t, game, unit, cell);
  const place = cellName(t, cell);
  const go = () => {
    command(moveOrder(unit, cell));
    aim(null);
    lookAt(cell);
  };
  return (
    <div className="piece-goal" role="status">
      <p>
        <strong>{t(isAttack ? 'conquest.world.ui.attackAt' : 'conquest.world.ui.goTo', { place })}</strong>
        <span>{error ? worldErrorText(t, error) : label}</span>
        {isAttack && route && route.turns > 1 && (
          <span>{t('conquest.world.ui.arrivesIn', { count: route.turns })}</span>
        )}
      </p>
      <div className="piece-goal-buttons world-orders">
        <button type="button" className="conquest-button" onClick={() => aim(null)}>
          {t('conquest.world.ui.cancel')}
        </button>
        <button
          type="button"
          className="conquest-button"
          data-tone={isAttack ? 'end' : 'primary'}
          disabled={!!error}
          onClick={go}
        >
          {t(isAttack ? 'conquest.world.ui.attack' : 'conquest.world.ui.go')}
        </button>
      </div>
    </div>
  );
}

function UnitOrders({ game, unit }: { game: ConquestState; unit: FieldUnit }) {
  const { t } = useTranslation();
  return (
    <div className="piece-orders">
      {garrisonable(game, unit) && (
        <OrderButton game={game} action={{ type: 'garrison_unit', unit: unit.id }}>
          {t('conquest.world.ui.garrison')}
        </OrderButton>
      )}
    </div>
  );
}

/** On a desk the actions are part of the card; on a phone they open over the map. */
function HeroOrders({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const isDesk = useIsDesk();
  const open = useWorldStore((s) => s.open);
  if (isDesk)
    return (
      <>
        <ActionDeck game={game} />
        <GuideBox game={game} />
      </>
    );
  return (
    <button
      type="button"
      className="conquest-button piece-actions"
      data-tone={game.actionPoints > 0 ? 'primary' : undefined}
      aria-haspopup="dialog"
      onClick={() => open('actions')}
    >
      <Icon name="bolt" />
      <span>{t('conquest.play.actionsButton')}</span>
      <ActionDots game={game} />
    </button>
  );
}

function hintKey(piece: MapPiece, moves: number, isJailed: boolean): string {
  if (isJailed && piece.id === 'hero') return 'conquest.world.jail.hint';
  if (!piece.isYours) return 'conquest.world.ui.enemyHint';
  if (piece.id === 'hero') return moves ? 'conquest.world.ui.heroHint' : 'conquest.world.ui.movedHint';
  return moves ? 'conquest.world.ui.unitHint' : 'conquest.world.ui.spentHint';
}

/** The picked piece at the foot of the map: who it is, what is left of it and what it can do now. */
export function PieceBar({
  game,
  map,
  children,
}: {
  game: ConquestState;
  map: MapWorld;
  /** The way to end the turn, always at hand. */
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const goal = useWorldStore((s) => s.goal);
  const { hero, units, cards } = game.world!;
  const isWaiting = cards.length > 0;
  const piece = map.pieces.find(({ id }) => id === map.picked) ?? map.pieces[0]!;
  const unit = units.find(({ id }) => id === piece.id);
  const target = unit ? unit.target : hero.target;
  const { moves } = unit ?? hero;
  const canOrder = !isWaiting && !game.isOver;
  const isYours = unit ? commandsUnit(game, unit) : true;
  const isAiming = canOrder && isYours && goal !== null;
  const isTravelling = canOrder && isYours && !isAiming && target !== undefined;
  const icon = <UnitIcon kind={piece.look} size={28} />;
  return (
    <section className="piece-bar" aria-label={t('conquest.world.ui.pieceBar')}>
      <div className="piece-head">
        <span className="piece-icon" data-side={unit ? unit.side : 'hero'}>
          {unit ? icon : <HeroFace id={game.character} fallback={icon} />}
        </span>
        <div className="piece-name">
          <h2>{piece.name}</h2>
          <p>{[unit && unitKit(t, unit), cellName(t, piece.cell)].filter(Boolean).join('. ')}</p>
        </div>
        <div className="piece-gauges">
          {unit && <Gauge label={t('conquest.world.ui.strength')} value={unit.strength} max={MAX_STRENGTH} />}
          {unit && isYours && (
            <Gauge label={t('conquest.world.ui.moves')} value={moves} max={UNIT_PROFILES[unit.type].moves} />
          )}
        </div>
      </div>
      {isAiming && <GoalOrder game={game} unit={unit} cell={goal} />}
      {isTravelling && <TripBlock game={game} unit={unit} />}
      {!isAiming && !isTravelling && (
        <p className="piece-hint">
          {t(isWaiting ? 'conquest.world.ui.cardFirst' : hintKey(piece, moves, isInside(game)))}
        </p>
      )}
      {canOrder && isYours && goal === null && (
        <>{unit ? <UnitOrders game={game} unit={unit} /> : <HeroOrders game={game} />}</>
      )}
      {canOrder && unit && (
        <button
          type="button"
          className="conquest-button piece-back"
          onClick={() => showOnMap('hero', hero.cell)}
        >
          {t('conquest.world.ui.backToSelf')}
        </button>
      )}
      <div className="piece-turn">{children}</div>
    </section>
  );
}
