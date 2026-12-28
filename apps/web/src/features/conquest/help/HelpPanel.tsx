import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { HUD_ITEMS, MAP_MARKS, PLACE_ITEMS, TONES, TURN_STEPS } from './helpItems.js';
import type { HudItem } from './helpItems.js';
import './help.css';

const isInPlay = (game: ConquestState, item: HudItem): boolean => {
  if (item === 'approval') return !!game.presidency;
  return item !== 'dose' || !!game.world?.atom;
};

/** The whole screen explained: how a turn goes, what each figure means and what the map and the colours say. */
export function HelpPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const items = [...HUD_ITEMS.filter((item) => isInPlay(game, item)), ...PLACE_ITEMS];
  return (
    <div className="help-panel">
      <section aria-labelledby="help-turn">
        <h3 id="help-turn">{t('conquest.help.turn')}</h3>
        <ol className="help-steps">
          {TURN_STEPS.map((step) => (
            <li key={step}>
              <strong>{t(`conquest.help.step.${step}`)}</strong>
              <span>{t(`conquest.help.step.${step}Hint`, { count: 3 })}</span>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="help-campaign">
        <h3 id="help-campaign">{t('conquest.help.campaign')}</h3>
        <p>{t('conquest.help.campaignHint')}</p>
      </section>
      <section aria-labelledby="help-numbers">
        <h3 id="help-numbers">{t('conquest.help.numbers')}</h3>
        <dl className="help-items">
          {items.map((item) => (
            <div key={item}>
              <dt>{t(`conquest.help.item.${item}.name`)}</dt>
              <dd>
                {t(`conquest.help.item.${item}.what`)} {t(`conquest.help.item.${item}.how`)}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="help-map">
        <h3 id="help-map">{t('conquest.help.map')}</h3>
        <ul className="help-marks">
          {MAP_MARKS.map((mark) => (
            <li key={mark}>{t(`conquest.help.mark.${mark}`)}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="help-orders">
        <h3 id="help-orders">{t('conquest.help.orders')}</h3>
        <ul className="help-marks">
          {TONES.map((tone) => (
            <li key={tone}>
              <span className="help-tone" data-tone={tone} aria-hidden="true" />
              {t(`conquest.help.tone.${tone}`)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default HelpPanel;
