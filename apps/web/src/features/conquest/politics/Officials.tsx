import { useTranslation } from 'react-i18next';
import type { ConquestState, Official } from '@republica/game-engine';
import { partyColor } from '../../../components/country-map/palette.js';
import { useGameImage } from '../../../hooks/useGameImage.js';
import { faceImage } from '../character/faces.js';
import { partyName } from '../labels.js';
import { facesOf } from './officialFaces.js';
import './officials.css';

function OfficialRow({ game, official, face }: { game: ConquestState; official: Official; face: string }) {
  const { t } = useTranslation();
  const { name, party, office, isYou, look } = official;
  const url = useGameImage(face);
  const title = isYou ? t(`conquest.office.${office}`) : t(`conquest.play.official.${office}.${look.gender}`);
  return (
    <li className="official" data-you={isYou || undefined}>
      {url ? <img src={url} width={48} height={48} alt="" /> : <span className="official-blank" />}
      <span className="official-text">
        <span>{title}</span>
        <strong>
          {name}
          {isYou && <span className="conquest-tag">{t('conquest.play.official.you')}</span>}
        </strong>
        <span className="official-party">
          <span
            className="conquest-swatch"
            style={{ background: partyColor(party, game) }}
            aria-hidden="true"
          />
          {partyName(t, party, game)}
        </span>
      </span>
    </li>
  );
}

/** Who governs a place: a face, the office, the name and the party. */
export function Officials({ game, officials }: { game: ConquestState; officials: readonly Official[] }) {
  const { t } = useTranslation();
  const faces = facesOf(officials, faceImage(game));
  return (
    <ul className="officials" aria-label={t('conquest.play.official.title')}>
      {officials.map((official, index) => (
        <OfficialRow key={official.office} game={game} official={official} face={faces[index]!} />
      ))}
    </ul>
  );
}
