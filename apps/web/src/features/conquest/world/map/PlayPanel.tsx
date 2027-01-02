import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { nationAt } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ProvincePicker } from '../../../../components/country-map/map/ProvincePicker.js';
import type { MapWorld } from '../../../../components/country-map/world/mapWorld.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { HeroFace } from '../../character/HeroFace.js';
import { useConquestStore } from '../../conquestStore.js';
import { useIsDesk } from '../../layout.js';
import { ProvincePanel } from '../../ProvincePanel.js';
import { HouseholdStrip } from '../../voter/HouseholdStrip.js';
import { ActionsButton } from '../actions/ActionsButton.js';
import { cellName } from '../worldLabels.js';
import { showOnMap, useWorldStore } from '../worldStore.js';
import { LandCard } from './LandCard.js';
import { PieceCard } from './PieceCard.js';
import { ForeignTownCard } from '../abroad/ForeignTownCard.js';
import { TownCard } from './TownCard.js';
import { useEscapeToUnpick } from './useEscapeToUnpick.js';
import '../orders.css';
import './pieceBar.css';

/** Nothing picked: the way back to the player's own figure and, on a desk, to any province by name. */
function RestCard({ game, map }: { game: ConquestState; map: MapWorld }) {
  const { t } = useTranslation();
  const isDesk = useIsDesk();
  const select = useConquestStore((s) => s.select);
  const open = useWorldStore((s) => s.open);
  const you = map.pieces[0]!;
  const pickSelf = () => showOnMap('hero', you.cell);
  return (
    <>
      <button type="button" className="piece-self" onClick={pickSelf}>
        <HeroFace game={game} fallback={<UnitIcon kind={you.look} size={28} />} />
        <span className="piece-self-text">
          <strong>{you.name}</strong>
          <span>{cellName(t, you.cell)}</span>
        </span>
      </button>
      {isDesk && <p className="piece-hint">{t('conquest.play.rest')}</p>}
      <ActionsButton game={game} onClick={isDesk ? pickSelf : () => open('actions')} />
      {isDesk && <HouseholdStrip game={game} />}
      {isDesk && <ProvincePicker selected={null} onSelect={select} />}
    </>
  );
}

/** What the player has touched on the map, and only that: their figure, a unit, a town or a province. */
export function PlayPanel({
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
  const isDesk = useIsDesk();
  const selected = useConquestStore((s) => s.selected);
  const select = useConquestStore((s) => s.select);
  const piece = map.pieces.find(({ id }) => id === map.picked);
  useEscapeToUnpick();
  const town = piece ? null : map.pickedTown;
  const nation = town && nationAt(town.cell);
  const province = piece || town ? null : selected;
  return (
    <section className="piece-bar" aria-label={t('conquest.play.picked')}>
      {piece && <PieceCard game={game} piece={piece} />}
      {town && nation && <ForeignTownCard game={game} town={town} nation={nation} pieces={map.pieces} />}
      {town && !nation && <TownCard game={game} cell={town.cell} pieces={map.pieces} />}
      {province && isDesk && <ProvincePanel game={game} id={province} onClose={() => select(null)} />}
      {province && !isDesk && <LandCard game={game} id={province} />}
      {!piece && !town && !province && <RestCard game={game} map={map} />}
      <div className="piece-turn">{children}</div>
    </section>
  );
}
