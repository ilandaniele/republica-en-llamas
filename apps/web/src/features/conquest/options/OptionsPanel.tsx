import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import type { IconName } from '../../../components/Icon.js';
import { LanguageSelector } from '../../../components/LanguageSelector.js';
import { useAuth } from '../../../hooks/useAuth.js';
import { useSounds } from '../../../hooks/useSounds.js';
import { PLAY_PATH } from '../../../lib/paths.js';
import { AbandonButton } from '../AbandonButton.js';
import { CloudStatus } from '../cloud/CloudStatus.js';
import { useGuideStore } from '../guide/guideStore.js';
import { RetireButton } from '../RetireButton.js';
import { useWorldStore } from '../world/worldStore.js';
import './options.css';

interface RowProps {
  icon: IconName;
  title: string;
  hint?: string;
  isOn?: boolean;
  onClick: () => void;
}

function OptionRow({ icon, title, hint, isOn, onClick }: RowProps) {
  const { t } = useTranslation();
  return (
    <button type="button" className="option-row" aria-pressed={isOn} onClick={onClick}>
      <Icon name={icon} />
      <span>
        <strong>{title}</strong>
        {hint && <span>{hint}</span>}
      </span>
      {isOn !== undefined && <span className="option-state">{t(isOn ? 'common.yes' : 'common.no')}</span>}
    </button>
  );
}

/** Everything that is not a move: learning the game, its settings and this save. */
export default function OptionsPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const open = useWorldStore((s) => s.open);
  const startGuide = useGuideStore((s) => s.start);
  const { soundEnabled, toggleSound } = useSounds();
  const learn = () => {
    startGuide(game);
    open(null);
  };
  return (
    <div className="options-panel">
      <section aria-labelledby="options-learn">
        <h3 id="options-learn">{t('conquest.play.options.learn')}</h3>
        {!game.isOver && (
          <OptionRow
            icon="graduation"
            title={t('conquest.play.options.tutorial')}
            hint={t('conquest.play.options.tutorialHint')}
            onClick={learn}
          />
        )}
        <OptionRow
          icon="book"
          title={t('conquest.play.options.help')}
          hint={t('conquest.play.options.helpHint')}
          onClick={() => open('help')}
        />
      </section>
      <section aria-labelledby="options-settings">
        <h3 id="options-settings">{t('conquest.play.options.settings')}</h3>
        <OptionRow
          icon={soundEnabled ? 'sound' : 'soundOff'}
          title={t('conquest.play.options.sound')}
          isOn={soundEnabled}
          onClick={toggleSound}
        />
        <div className="option-row">
          <Icon name="globe" />
          <strong>{t('conquest.play.options.language')}</strong>
          <LanguageSelector />
        </div>
      </section>
      <section aria-labelledby="options-game">
        <h3 id="options-game">{t('conquest.play.options.game')}</h3>
        <CloudStatus />
        {user && (
          <OptionRow
            icon="person"
            title={t('conquest.games.title')}
            hint={t('conquest.games.hint')}
            onClick={() => {
              open(null);
              void navigate(PLAY_PATH, { state: { games: true } });
            }}
          />
        )}
        <OptionRow
          icon="plus"
          title={t('conquest.play.options.newGame')}
          hint={t(user ? 'conquest.play.replace.kept' : 'conquest.play.options.newGameHint')}
          onClick={() => void navigate(PLAY_PATH, { state: { fresh: true } })}
        />
        <OptionRow
          icon="chevronLeft"
          title={t('conquest.play.options.leave')}
          hint={t('conquest.play.options.leaveHint')}
          onClick={() => void navigate('/')}
        />
        <RetireButton game={game} />
        <AbandonButton />
      </section>
    </div>
  );
}
