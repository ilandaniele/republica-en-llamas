import { CasaRosadaEmblem } from '../../components/casa-rosada/CasaRosadaEmblem.js';
import { useGameImage } from '../../hooks/useGameImage.js';
import { HOME_MODES } from './homeModes.js';
import type { HomeMode } from './homeModes.js';

const EMBERS = [8, 19, 27, 41, 56, 68, 77, 91];

export function ModeStage({ mode }: { mode: HomeMode }) {
  const scene = HOME_MODES.find(({ id }) => id === mode)?.scene;
  const image = useGameImage(scene ?? '');
  return (
    <div className="home-stage" key={mode}>
      {scene ? (
        <img src={image} alt="" className="home-stage-scene" />
      ) : (
        <>
          <div className="home-embers" aria-hidden="true">
            {EMBERS.map((left, index) => (
              <i key={left} style={{ left: `${left}%`, animationDelay: `${index * -0.9}s` }} />
            ))}
          </div>
          <CasaRosadaEmblem className="home-stage-island" />
        </>
      )}
    </div>
  );
}
