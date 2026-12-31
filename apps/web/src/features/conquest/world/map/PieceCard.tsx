import { useTranslation } from 'react-i18next';
import {
  MAX_STRENGTH,
  UNIT_PROFILES,
  cityAt,
  commandsUnit,
  garrisonable,
  isInside,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { Icon } from '../../../../components/Icon.js';
import { HeroFace } from '../../character/HeroFace.js';
import type { MapPiece } from '../../../../components/country-map/world/mapWorld.js';
import { hasMouse, useIsDesk } from '../../layout.js';
import { GuideBox } from '../../ai/GuideBox.js';
import { ActionDeck } from '../actions/ActionDeck.js';
import { ActionsButton } from '../actions/ActionsButton.js';
import { OrderButton } from '../OrderButton.js';
import { unitKit } from '../unitNames.js';
import { cellName } from '../worldLabels.js';
import { useWorldStore } from '../worldStore.js';
import { GoalOrder } from './GoalOrder.js';
import { TripBlock } from './TripBlock.js';
import { unitPhoto } from '../../../../components/country-map/world/unitPictures.js';
import { CloseButton } from '../../CloseButton.js';
import '../orders.css';
import './pieceBar.css';
import './townCard.css';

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
  const isDesk = useIsDesk();
  const open = useWorldStore((s) => s.open);
  if (isDesk)
    return (
      <>
        <ActionDeck game={game} />
        <GuideBox game={game} />
      </>
    );
  return <ActionsButton game={game} onClick={() => open('actions')} />;
}

function hintKey(piece: MapPiece, moves: number, isJailed: boolean): string {
  if (isJailed && piece.id === 'hero') return 'conquest.world.jail.hint';
  if (!piece.isYours) return 'conquest.world.ui.enemyHint';
  if (!moves) return piece.id === 'hero' ? 'conquest.world.ui.movedHint' : 'conquest.world.ui.spentHint';
  const button = hasMouse() ? 'click' : 'tap';
  return `conquest.play.order.${piece.id === 'hero' ? 'hero' : 'unit'}.${button}`;
}

/** The picked piece: who it is, what is left of it and what it can do now. */
export function PieceCard({ game, piece }: { game: ConquestState; piece: MapPiece }) {
  const { t } = useTranslation();
  const isDesk = useIsDesk();
  const goal = useWorldStore((s) => s.goal);
  const pick = useWorldStore((s) => s.pick);
  const visitTown = useWorldStore((s) => s.visitTown);
  const city = cityAt(piece.cell);
  const { hero, units, cards } = game.world!;
  const isWaiting = cards.length > 0;
  const unit = units.find(({ id }) => id === piece.id);
  const target = unit ? unit.target : hero.target;
  const { moves } = unit ?? hero;
  const canOrder = !isWaiting && !game.isOver;
  const isYours = unit ? commandsUnit(game, unit) : true;
  const isAiming = canOrder && isYours && goal !== null;
  const isTravelling = canOrder && isYours && !isAiming && target !== undefined;
  const icon = <UnitIcon kind={piece.look} size={28} />;
  return (
    <>
      <div className="piece-head">
        <span className="piece-icon" data-side={unit ? unit.side : 'hero'}>
          {unit ? (
            <img src={unitPhoto(unit.type)} className="piece-photo" width={44} height={44} alt="" />
          ) : (
            <HeroFace game={game} fallback={icon} />
          )}
        </span>
        <div className="piece-name">
          <h2>{piece.name}</h2>
          <p>{[unit && unitKit(t, unit), cellName(t, piece.cell)].filter(Boolean).join('. ')}</p>
        </div>
        <CloseButton label={t('conquest.play.unpick')} onClick={() => pick(null)} />
        <div className="piece-gauges">
          {unit && <Gauge label={t('conquest.world.ui.strength')} value={unit.strength} max={MAX_STRENGTH} />}
          {unit && isYours && (
            <Gauge label={t('conquest.world.ui.moves')} value={moves} max={UNIT_PROFILES[unit.type].moves} />
          )}
        </div>
      </div>
      {city && !isAiming && (
        <button type="button" className="conquest-button town-link" onClick={() => visitTown(city.cell)}>
          <Icon name="building" />
          {t('conquest.play.province', { place: city.name })}
        </button>
      )}
      {isAiming && !isDesk && <GoalOrder game={game} unit={unit} cell={goal} />}
      {isTravelling && <TripBlock game={game} unit={unit} />}
      {!isTravelling && (!isAiming || isDesk) && (
        <p className="piece-hint">
          {t(isWaiting ? 'conquest.world.ui.cardFirst' : hintKey(piece, moves, isInside(game)))}
        </p>
      )}
      {canOrder && isYours && (isDesk || !isAiming) && (
        <>{unit ? <UnitOrders game={game} unit={unit} /> : <HeroOrders game={game} />}</>
      )}
    </>
  );
}
