import { canonicalPresident, PRESIDENT_LABELS } from '@republica/game-engine';
import type { GameOverReason, GameState } from '@republica/game-engine';
import { i18n } from '../../lib/i18n.js';
import { formatNumber } from '../../lib/locale.js';
import { type IconName } from '../../components/Icon.js';

export function presidentName(presidentId: string): string {
  return PRESIDENT_LABELS[canonicalPresident(presidentId) ?? ''] ?? i18n.t('newspaper.thePresident');
}

export interface Medal {
  icon: IconName;
  labelKey: string;
}

export function getRunMedals(gs: GameState, isCrisisExpress: boolean): Medal[] {
  const medals: Medal[] = [];
  const isWin = gs.gameOverReason === 'term_complete';
  if (gs.turn >= 20) medals.push({ icon: 'trophy', labelKey: 'medal.survivor' });
  if (gs.economic.inflation < 30) medals.push({ icon: 'coins', labelKey: 'medal.economist' });
  if (gs.political.popularity >= 70) medals.push({ icon: 'crown', labelKey: 'medal.popular' });
  if (isCrisisExpress && isWin) medals.push({ icon: 'bolt', labelKey: 'medal.crisisExpress' });
  if (!isWin && gs.turn >= 15) medals.push({ icon: 'skull', labelKey: 'medal.endurance' });
  return medals;
}

function describeEnding(gameState: GameState, reason: GameOverReason, presidentId: string): string {
  const run = { president: presidentName(presidentId), turns: gameState.turn };
  return reason === 'term_complete'
    ? i18n.t('share.text.completed', run)
    : i18n.t('share.text.collapsed', { ...run, cause: i18n.t(`share.cause.${reason}`) });
}

export function buildViralText(
  gameState: GameState,
  reason: GameOverReason,
  presidentId: string,
  anibalLine: string,
): string {
  const score = formatNumber(gameState.score);
  const difficulty = i18n.t(`difficulty.${gameState.difficulty}.label`);
  return [
    describeEnding(gameState, reason, presidentId),
    i18n.t('share.text.inflation', { inflation: Math.round(gameState.economic.inflation) }),
    i18n.t('share.text.radio', { line: anibalLine }),
    `\n${i18n.t('share.text.score', { score, difficulty })}`,
    `\n${i18n.t('share.text.play')}`,
  ].join(' ');
}
