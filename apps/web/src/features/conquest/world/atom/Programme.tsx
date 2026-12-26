import { useTranslation } from 'react-i18next';
import {
  ATOM_READY,
  DESIGN_GATE,
  MAX_WARHEADS,
  MIN_RESERVES,
  TEST_CHANCE,
  atomOf,
  hasTech,
  holdsPresidency,
  programmeHold,
  programmePace,
} from '@republica/game-engine';
import type { AtomMove, ConquestState } from '@republica/game-engine';
import { AtomOrder } from './AtomOrder.js';
import { LaunchNeeds } from './LaunchNeeds.js';
import { Meter } from './Meter.js';

const FIRST_STEP = 'enrichment';

/** The steps that fit how far the programme got, in the order they come. */
function stepsOf(game: ConquestState): AtomMove[] {
  const { progress, tested } = atomOf(game);
  if (progress === null)
    return [...(hasTech(game, FIRST_STEP) ? ['start' as const] : []), 'leave_treaty', 'join_treaty'];
  const work: AtomMove[] = progress < ATOM_READY ? ['push'] : tested ? ['assemble'] : ['test'];
  return [...work, 'leave_treaty', 'dismantle'];
}

function Work({ game, progress }: { game: ConquestState; progress: number }) {
  const { t } = useTranslation();
  const { suspicion, tested, warheads } = atomOf(game);
  const hold = programmeHold(game);
  if (tested)
    return (
      <>
        <p>{t('conquest.atom.tested')}</p>
        <Meter
          label={t('conquest.atom.warheads')}
          value={(warheads / MAX_WARHEADS) * 100}
          text={t('conquest.atom.warheadsValue', { count: warheads, max: MAX_WARHEADS })}
        />
      </>
    );
  return (
    <>
      <Meter
        label={t('conquest.atom.progress')}
        value={progress}
        text={t('conquest.atom.progressValue', { value: Math.round(progress) })}
        gate={DESIGN_GATE}
      />
      <p>
        {hold
          ? t(`conquest.atom.hold.${hold}`, { min: MIN_RESERVES, chance: TEST_CHANCE * 100 })
          : t('conquest.atom.pace', { count: programmePace(game) })}
      </p>
      <Meter
        label={t('conquest.atom.suspicion')}
        value={suspicion}
        text={t('conquest.atom.progressValue', { value: Math.round(suspicion) })}
        tone="danger"
      />
      <p>{t('conquest.atom.suspicionHint')}</p>
    </>
  );
}

/** Building the bomb, or deciding not to: how far it got, what stops it and the next step. */
export function Programme({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { progress, treaty, warheads } = atomOf(game);
  const isPresident = holdsPresidency(game);
  return (
    <section aria-labelledby="atom-programme">
      <h3 id="atom-programme">{t('conquest.atom.programme')}</h3>
      <p>{t(`conquest.atom.${treaty ? 'treatyOn' : 'treatyOff'}`)}</p>
      {!isPresident && <p>{t('conquest.atom.onlyPresident')}</p>}
      {isPresident && progress === null && (
        <p>
          {hasTech(game, FIRST_STEP)
            ? t('conquest.atom.none')
            : t('conquest.atom.needsTech', { tech: t(`conquest.world.tech.${FIRST_STEP}`) })}
        </p>
      )}
      {isPresident && progress !== null && <Work game={game} progress={progress} />}
      {isPresident && (
        <ul className="atom-orders">
          {stepsOf(game).map((move) => (
            <AtomOrder key={move} game={game} move={move} />
          ))}
        </ul>
      )}
      {isPresident && warheads > 0 && (
        <>
          <h4>{t('conquest.atom.button')}</h4>
          <p>
            {t('conquest.atom.buttonHint')} {t('conquest.atom.buttonWhere')}
          </p>
          <LaunchNeeds game={game} nation={game.world!.wars[0]?.nation ?? null} />
        </>
      )}
    </section>
  );
}
