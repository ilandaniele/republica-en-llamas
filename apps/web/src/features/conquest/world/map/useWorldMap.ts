import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import {
  CONQUEST_PROVINCE_IDS,
  PLACES,
  atomOf,
  capitalCell,
  cellDistance,
  commandsUnit,
  currentWorldCard,
  heroReach,
  holdsPresidency,
  isHidden,
  leadsResistance,
  openStories,
  provinceOf,
  reachableCells,
  winterOf,
  zonesOf,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';
import type {
  HeroLook,
  MapNation,
  MapPiece,
  MapTrip,
  MapWorld,
  MapZone,
  PieceId,
} from '../../../../components/country-map/world/mapWorld.js';
import { nationNames, standingsOf } from '../nations/standings.js';
import { useConquestStore } from '../../conquestStore.js';
import type { Translate } from '../../labels.js';
import { unitName } from '../unitNames.js';
import { nationName, ruinName, storyName } from '../worldLabels.js';
import { useWorldStore } from '../worldStore.js';
import { goalOf, moveOrder, preyOf, tripOf } from './orders.js';

const NOWHERE: ReadonlySet<number> = new Set();
const NO_PREY: readonly number[] = [];

function heroLook(game: ConquestState): HeroLook {
  if (holdsPresidency(game)) return 'hero_president';
  return leadsResistance(game) ? 'hero_rebel' : 'hero';
}

/** The units the player can see: their own, and every other that is not hiding from them. */
export function visibleUnits(game: ConquestState): FieldUnit[] {
  const watcher = leadsResistance(game) ? 'resistance' : 'state';
  return game.world!.units.filter((unit) => !isHidden(game, unit, watcher));
}

/** Pieces that share a cell stand side by side, with the player always in the middle of theirs. */
function standAside(pieces: MapPiece[]): MapPiece[] {
  const taken = new Map<number, number>();
  return pieces.map((piece) => {
    const slot = taken.get(piece.cell) ?? 0;
    taken.set(piece.cell, slot + 1);
    return { ...piece, slot };
  });
}

function piecesOf(t: Translate, game: ConquestState): MapPiece[] {
  const { hero } = game.world!;
  const you: MapPiece = {
    id: 'hero',
    look: heroLook(game),
    side: leadsResistance(game) ? 'resistance' : 'state',
    cell: hero.cell,
    slot: 0,
    trail: hero.trail,
    isYours: true,
    name: game.player.name,
  };
  const units = visibleUnits(game).map((unit): MapPiece => ({
    id: unit.id,
    look: unit.type,
    side: unit.side,
    cell: unit.cell,
    slot: 0,
    strength: unit.strength,
    trail: unit.trail,
    isYours: commandsUnit(game, unit),
    name: unitName(t, game, unit),
  }));
  return standAside([you, ...units]);
}

const tripsOf = (t: Translate, game: ConquestState): MapTrip[] =>
  [undefined, ...game.world!.units.filter((unit) => commandsUnit(game, unit))]
    .map((unit) => tripOf(t, game, unit))
    .filter((trip) => trip !== null);

function aftermathOf(
  t: Translate,
  game: ConquestState,
): Pick<MapWorld, 'ruins' | 'incoming' | 'fallout' | 'winter'> {
  const atom = atomOf(game);
  const { ruins, incoming, fallout } = atom;
  return {
    ruins: ruins.map((cell) => ({ cell, name: ruinName(t, cell) })),
    incoming: incoming && { cell: incoming.cell, label: t('conquest.atom.target') },
    fallout,
    winter: winterOf(atom),
  };
}

/** Cells between two zones of the same owner for both to carry its name. */
const NAME_EVERY = 16;

const zonesHeldBy = (game: ConquestState, side: MapZone['side'], owner = ''): MapZone[] =>
  zonesOf(game, side).reduce<MapZone[]>((zones, cell) => {
    const isNamed = !zones.some((zone) => zone.isNamed && cellDistance(zone.cell, cell) < NAME_EVERY);
    return [...zones, { cell, side, owner, isNamed }];
  }, []);

const allZones = (game: ConquestState): MapZone[] => [
  ...zonesHeldBy(game, 'resistance', game.world!.group?.name),
  ...zonesHeldBy(game, 'rebels', game.world!.rival?.name),
];

const garrisonsOf = ({ provinces }: ConquestState) =>
  CONQUEST_PROVINCE_IDS.map((province) => ({
    province,
    cell: capitalCell(province),
    troops: provinces[province]!.troops,
    force: provinces[province]!.force,
  }));

const HOME = 'ar';

function nationsOf(game: ConquestState, language: string): MapNation[] {
  const home = {
    id: HOME,
    lon: -64,
    lat: -34.6,
    power: 10,
    name: nationName(HOME, language),
    mark: 'home',
  } as const;
  return [home, ...standingsOf(game, nationNames(language))];
}

/** With two pieces on the same ground, a second tap picks the one below. */
function pieceUnder(pieces: readonly MapPiece[], tapped: PieceId, picked: PieceId | null): MapPiece {
  const first = pieces.find(({ id }) => id === tapped)!;
  if (tapped !== picked) return first;
  return pieces.find(({ id, cell }) => id !== tapped && cell === first.cell) ?? first;
}

/** Joins the game and what the player has picked into what the map draws, and turns taps into orders. */
export function useWorldMap(game: ConquestState): MapWorld | undefined {
  const { t, i18n } = useTranslation();
  const { piece, goal, look, pick, aim, lookAt, visitNation } = useWorldStore(
    useShallow((s) => ({
      piece: s.piece,
      goal: s.goal,
      look: s.look,
      pick: s.pick,
      aim: s.aim,
      lookAt: s.lookAt,
      visitNation: s.visitNation,
    })),
  );
  const command = useConquestStore((s) => s.command);
  const select = useConquestStore((s) => s.select);
  const { world } = game;

  const pieces = useMemo(() => (world ? piecesOf(t, game) : []), [t, game, world]);
  const trips = useMemo(() => (world ? tripsOf(t, game) : []), [t, game, world]);
  const matters = useMemo(
    () => (world ? openStories(game).map((story) => ({ cell: story.cell, name: storyName(t, story) })) : []),
    [t, game, world],
  );
  const aftermath = useMemo(() => (world ? aftermathOf(t, game) : null), [t, game, world]);
  const garrisons = useMemo(() => garrisonsOf(game), [game]);
  const sites = useMemo(
    () => PLACES.map(({ id, kind, cell }) => ({ id, kind, cell, name: t(`conquest.world.place.${id}`) })),
    [t],
  );
  const nations = useMemo(() => (world ? nationsOf(game, i18n.language) : []), [game, world, i18n.language]);
  const zones = useMemo(() => (world ? allZones(game) : []), [game, world]);
  const picked = pieces.find(({ id }) => id === piece) ?? pieces[0] ?? null;
  const canOrder = !!world && !!picked?.isYours && !world.cards.length && !game.isOver;
  const unit = typeof picked?.id === 'number' ? world!.units.find(({ id }) => id === picked.id) : undefined;
  const reach = useMemo(() => {
    if (!canOrder) return NOWHERE;
    return new Set((unit ? reachableCells(game, unit) : heroReach(game)).keys());
  }, [canOrder, game, unit]);
  const prey = useMemo(
    () => (canOrder && unit ? preyOf(game, unit, pieces) : NO_PREY),
    [canOrder, game, unit, pieces],
  );
  const aimed = useMemo(
    () => (canOrder && goal !== null ? goalOf(t, game, unit, goal) : null),
    [canOrder, t, game, unit, goal],
  );

  if (!world || !aftermath) return undefined;
  const card = currentWorldCard(game);

  const onCell = (cell: number, isOrder: boolean) => {
    if (!canOrder || cell === picked!.cell) {
      select(provinceOf(cell));
      return;
    }
    if (!isOrder && cell !== goal) return aim(cell);
    const order = goalOf(t, game, unit, cell);
    if (!order.error) command(moveOrder(unit, cell));
    aim(order.error ? cell : null);
  };
  const onPiece = (tapped: PieceId) => {
    const target = pieceUnder(pieces, tapped, picked?.id ?? null);
    if (!target.isYours && unit && canOrder) return onCell(target.cell, false);
    if (target.id === picked?.id) lookAt(target.cell);
    else pick(target.id);
  };

  const onNation = (id: string) => (id === HOME ? lookAt(world.hero.cell) : visitNation(id));

  return {
    pieces,
    garrisons,
    sites,
    matters,
    nations,
    zones,
    scars: world.scars,
    scenes: world.scenes,
    ...aftermath,
    picked: picked?.id ?? null,
    reach,
    prey,
    goal: aimed,
    trips: aimed ? trips.filter(({ id }) => id !== picked?.id) : trips,
    look: look ? { cell: look.cell, key: `${look.take}` } : { cell: world.hero.cell, key: 'start' },
    cardCell: card?.cell ?? null,
    onPiece,
    onNation,
    onCell,
  };
}
