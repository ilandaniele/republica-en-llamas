import { CAPITAL } from '@republica/game-engine';
import { CAPITAL_INSET, CONQUEST_MAP, MAP_PROVINCES } from '../../components/country-map/palette.js';

interface Props {
  home: string;
  onChoose: (province: string) => void;
}

/** Pointer shortcut for the province list beside it, which is what keyboards and screen readers use. */
export function HomeProvinceMap({ home, onChoose }: Props) {
  return (
    <svg
      className="conquest-home-map"
      viewBox={`0 0 ${CONQUEST_MAP.width} ${CONQUEST_MAP.height}`}
      aria-hidden="true"
    >
      {CONQUEST_MAP.provinces.map(({ id, d }) => (
        <path key={id} d={d} data-province={id} onClick={() => onChoose(id)} />
      ))}
      <circle {...CAPITAL_INSET} data-chosen={home === CAPITAL} onClick={() => onChoose(CAPITAL)} />
      <path className="conquest-home-map-chosen" d={MAP_PROVINCES.get(home)!.d} />
    </svg>
  );
}
