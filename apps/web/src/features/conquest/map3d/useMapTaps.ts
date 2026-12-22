import { useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import type { Object3D } from 'three';
import type { ConquestState } from '@republica/game-engine';
import type { MapOrders } from '../orders/useMapOrders.js';
import { badgeAnchor, troopAnchor } from './anchors.js';
import { CLICK_SLOP_PX } from './geometry.js';
import { badgeSize } from './labelLayout.js';
import { toScreen, troopsAt } from './troopPicking.js';

/** What `userData` says a piece of the map belongs to. */
export type MapPiece = { province: string } | { troops: string };

function ownerOf(object: Object3D | null, piece: 'province' | 'troops'): string | null {
  for (let node = object; node; node = node.parent)
    if (typeof node.userData[piece] === 'string') return node.userData[piece];
  return null;
}

/** One click handler for the whole map: it tells a tap on some troops from a tap on a province. */
export function useMapTaps({
  game,
  shown,
  counted,
  heights,
  selected,
  orders,
}: {
  game: ConquestState;
  /** Provinces with troops on the map, and those whose count is showing. */
  shown: ReadonlySet<string>;
  counted: ReadonlySet<string>;
  heights: Record<string, number>;
  selected: string | null;
  orders: MapOrders;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  return (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > CLICK_SLOP_PX) return;
    const tap = { x: ((event.pointer.x + 1) / 2) * size.width, y: ((1 - event.pointer.y) / 2) * size.height };
    const land = ownerOf(event.object, 'province');
    const markers = [...shown].map((id) => {
      const height = heights[id]!;
      return {
        id,
        foot: toScreen(troopAnchor(id, height), camera, size),
        badge: {
          ...toScreen(badgeAnchor(id, height, id === selected), camera, size),
          ...badgeSize(game.provinces[id]!.troops),
        },
        counted: counted.has(id),
      };
    });
    const troops = troopsAt(tap, land, markers) ?? ownerOf(event.object, 'troops');
    if (troops) orders.onTroops(troops);
    else if (land) orders.onProvince(land);
  };
}
