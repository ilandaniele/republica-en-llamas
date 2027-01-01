import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TECH_CARD,
  answerCost,
  mustAnswer,
  technologyOf,
  worldOptionError,
  worldOptions,
} from '@republica/game-engine';
import type { ConquestState, WorldCard, WorldOption } from '@republica/game-engine';
import { EventIllustration } from '../../../components/illustrations/EventIllustration.js';
import { AnswerBudget } from '../AnswerBudget.js';
import { CardFrame } from '../CardFrame.js';
import { useConquestStore } from '../conquestStore.js';
import { IllustratedCard } from '../IllustratedCard.js';
import { OwnAnswer } from '../ai/OwnAnswer.js';
import { EffectChips } from '../EffectChips.js';
import { effectChips, effectMarks, plainMarks, signed, costMark } from '../labels.js';
import type { EffectMark, Translate } from '../labels.js';
import { atomChips } from './atom/readings.js';
import { abroadChips } from './abroad/abroadText.js';
import { jailChips } from './jail.js';
import { worldCardScene } from './worldCardScenes.js';
import { cardNames, worldErrorText } from './worldLabels.js';

const CHOICE_COLORS = ['choice-orange', 'choice-blue'] as const;
const PASS = 'pass';

/** Everything an answer is known to bring, before giving it. */
function outcomes(t: Translate, game: ConquestState, card: WorldCard, option: WorldOption): EffectMark[] {
  const { effect, ties, tension, science, sends, chance, leadsTo, atom, jail, prize, prison, abroad } =
    option;
  const { nation } = cardNames(t, card);
  const rest = [
    ...(ties ? [t('conquest.world.ui.outcome.ties', { nation, change: signed(ties) })] : []),
    ...(tension ? [t(`conquest.world.ui.outcome.${tension > 0 ? 'escalates' : 'calms'}`, { nation })] : []),
    ...(science ? [t('conquest.world.ui.outcome.science', { change: signed(science) })] : []),
    ...(sends ? [t('conquest.world.ui.outcome.sends', { unit: t(`conquest.world.unit.${sends}`) })] : []),
    ...(atom ? atomChips(t, game, atom) : []),
    ...(chance ? [t('conquest.world.ui.chance', { chance: Math.round(chance * 100) })] : []),
    ...(jail ? jailChips(t, jail) : []),
    ...(abroad && card.nation ? abroadChips(t, game, card.nation, abroad) : []),
    ...(prize ? [t('conquest.world.ui.outcome.prize', { prize: effectChips(t, prize).join(', ') })] : []),
    ...(prison ? [t(`conquest.world.ui.outcome.${chance ? 'prison' : 'sentence'}`, { count: prison })] : []),
    ...(leadsTo ? [t('conquest.world.ui.outcome.news')] : []),
  ];
  return [...(effect ? effectMarks(t, effect) : []), ...plainMarks(rest)];
}

/** What one answer says and what it brings. */
function optionText(t: Translate, game: ConquestState, card: WorldCard, option: WorldOption) {
  const { id } = option;
  if (id === PASS) return { label: t('conquest.play.answer.pass'), marks: [], hint: '' };
  if (card.id === TECH_CARD) {
    return {
      label: t(`conquest.world.tech.${id}`),
      marks: [],
      hint: `${t(`conquest.world.techHint.${id}`)} ${t('conquest.world.ui.scienceCost', { cost: technologyOf(id)!.cost })}`,
    };
  }
  return {
    label: t(`conquest.world.card.${card.id}.option.${id}`, cardNames(t, card)),
    marks: outcomes(t, game, card, option),
    hint: '',
  };
}

/** A card of the living world, answered through the local game. */
export function WorldCardDialog({
  game,
  card,
  header,
}: {
  game: ConquestState;
  card: WorldCard;
  header: ReactNode;
}) {
  const { t } = useTranslation();
  const command = useConquestStore((s) => s.command);
  const values = cardNames(t, card);
  const key = `conquest.world.card.${card.id}`;
  const { scene, category } = worldCardScene(card.id);
  const isForced = mustAnswer(card.id);
  return (
    <CardFrame
      className="event-card conquest-event"
      aria-labelledby="world-card-title"
      aria-describedby="world-card-body"
    >
      {header}
      <IllustratedCard
        category={category}
        titleId="world-card-title"
        title={t(`${key}.title`, values)}
        illustration={<EventIllustration eventCategory={category} scene={scene} />}
        body={
          <p id="world-card-body" className="event-description">
            {t(`${key}.body`, values)}
          </p>
        }
      >
        <AnswerBudget game={game} isForced={isForced} />
        <fieldset className="conquest-event-choices">
          <legend className="sr-only">{t('conquest.event.choose')}</legend>
          {worldOptions(game, card).map((option, choice) => {
            const error = worldOptionError(game, choice);
            const { label, marks, hint } = optionText(t, game, card, option);
            const color = option.id === PASS ? 'choice-pass' : CHOICE_COLORS[choice % CHOICE_COLORS.length];
            const cost = isForced ? [] : [costMark(t, answerCost(card.id, option))];
            return (
              <button
                key={option.id}
                type="button"
                className={`pixel-choice-card conquest-event-choice ${color}`}
                disabled={!!error}
                onClick={() => command({ type: 'answer', choice })}
              >
                <span className="choice-description">{label}</span>
                <EffectChips marks={[...cost, ...marks]} />
                {(hint || error) && (
                  <span className="conquest-event-effects">
                    {[hint, error && worldErrorText(t, error)].filter(Boolean).join(' ')}
                  </span>
                )}
              </button>
            );
          })}
        </fieldset>
        <OwnAnswer game={game} />
      </IllustratedCard>
    </CardFrame>
  );
}
