import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import {
  CITIES,
  CONQUEST_PROVINCE_IDS,
  FOREIGN_CITIES,
  PLACES,
  atomOf,
  capitalCell,
  cellDistance,
  commandsUnit,
  currentWorldCard,
  foreignCityCell,
  heroReach,
  holdsPresidency,
  isHidden,
  leadsResistance,
  nationAt,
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
  MapTown,
  MapTrip,
  MapWorld,
  MapZone,
  PieceId,
} from '../../../../components/country-map/world/mapWorld.js';
import { nationNames, standingsOf } from '../nations/standings.js';
import { useConquestStore } from '../../conquestStore.js';
import { hasMouse } from '../../layout.js';
import type { Translate } from '../../labels.js';
import { unitName } from '../unitNames.js';
import { nationName, ruinName, storyName } from '../worldLabels.js';
import { useWorldStore } from '../worldStore.js';
import { goalOf, preyOf, tripOf } from './orders.js';
import { useSendPiece } from './useSendPiece.js';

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
  const ownSide = leadsResistance(game) ? 'resistance' : 'state';
  const you: MapPiece = {
    id: 'hero',
    look: heroLook(game),
    side: ownSide,
    cell: hero.cell,
    slot: 0,
    trail: hero.trail,
    isYours: true,
    isEnemy: false,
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
    isEnemy: unit.side !== ownSide,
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

/** Every town that can be touched, the neighbours' included. */
const TOWNS: readonly MapTown[] = [
  ...CITIES,
  ...FOREIGN_CITIES.map(({ nation, name, cell }) => ({ id: nation, name, cell })),
];

/** With two pieces on the same ground, a second tap picks the one below. */
function pieceUnder(pieces: readonly MapPiece[], tapped: PieceId, picked: PieceId | null): MapPiece {
  const first = pieces.find(({ id }) => id === tapped)!;
  if (tapped !== picked) return first;
  return pieces.find(({ id, cell }) => id !== tapped && cell === first.cell) ?? first;
}

/** Joins the game and what the player has picked into what the map draws, and turns taps into orders. `isCovered` while a card is on the table. */
export function useWorldMap(game: ConquestState, isCovered = false): MapWorld | undefined {
  const { t, i18n } = useTranslation();
  const { piece, goal, town, look, pick, aim, lookAt, visitTown, visitNation } = useWorldStore(
    useShallow((s) => ({
      piece: s.piece,
      goal: s.goal,
      town: s.town,
      look: s.look,
      pick: s.pick,
      aim: s.aim,
      lookAt: s.lookAt,
      visitTown: s.visitTown,
      visitNation: s.visitNation,
    })),
  );
  const select = useConquestStore((s) => s.select);
  const send = useSendPiece();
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
  const picked = pieces.find(({ id }) => id === piece) ?? null;
  const isFreeToMove = !!world && !world.cards.length && !game.isOver;
  const canOrder = isFreeToMove && !!picked?.isYours;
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

  /** The right button sends whoever is picked, or the player, at once; an attack or a closed way is asked first. */
  const order = (cell: number) => {
    if (!isFreeToMove) return;
    const { error, isAttack } = goalOf(t, game, unit, cell);
    if (!error && !isAttack) return send(unit, cell);
    if (!canOrder) pick('hero');
    aim(cell);
  };
  /** Whether a tap was for the picked piece; a finger says where and then confirms. */
  const isOrdered = (cell: number, isOrder: boolean) => {
    const from = canOrder ? picked!.cell : world.hero.cell;
    const isGoal = cell !== from && (isOrder || (canOrder && !hasMouse()));
    if (isGoal && isOrder) order(cell);
    else if (isGoal) aim(cell);
    return isGoal || isOrder;
  };
  const onCell = (cell: number, isOrder: boolean) => {
    if (isOrdered(cell, isOrder)) return;
    pick(null);
    const nation = nationAt(cell);
    select(provinceOf(cell));
    if (nation) visitTown(foreignCityCell(nation)!);
  };
  const onTown = ({ cell }: MapTown, isOrder: boolean) => {
    if (isOrdered(cell, isOrder)) return;
    select(null);
    visitTown(cell);
  };
  const onPiece = (tapped: PieceId, isOrder: boolean) => {
    const target = pieceUnder(pieces, tapped, picked?.id ?? null);
    const isTarget = !target.isYours && unit && canOrder;
    if (isOrder || (isTarget && !hasMouse())) return onCell(target.cell, isOrder);
    select(null);
    pick(target.id);
  };

  const onNation = (id: string) => (id === HOME ? lookAt(world.hero.cell) : visitNation(id));

  return {
    pieces,
    garrisons,
    sites,
    towns: TOWNS,
    matters,
    nations,
    zones,
    scars: world.scars,
    scenes: world.scenes,
    ...aftermath,
    picked: picked?.id ?? null,
    pickedTown: TOWNS.find(({ cell }) => cell === town) ?? null,
    isCovered,
    reach,
    prey,
    goal: aimed,
    trips: aimed ? trips.filter(({ id }) => id !== picked?.id) : trips,
    look: look
      ? { cell: look.cell, key: `${look.take}`, follow: look.follow }
      : { cell: world.hero.cell, key: 'start' },
    cardCell: card?.cell ?? null,
    onPiece,
    onTown,
    onNation,
    onCell,
  };
}
