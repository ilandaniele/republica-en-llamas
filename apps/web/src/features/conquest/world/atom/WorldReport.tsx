import { useTranslation } from 'react-i18next';
import { MAX_BRINK, armedNations, atomOf, cityAt, winterOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { nationName } from '../worldLabels.js';
import { AtomOrder } from './AtomOrder.js';
import { Facts } from './Facts.js';
import type { Fact } from './Facts.js';
import { deadText } from './readings.js';

/** Who has the bomb, who is about to use it and what the ones that fell left behind. */
export function WorldReport({ game }: { game: ConquestState }) {
  const { t, i18n } = useTranslation();
  const atom = atomOf(game);
  const { standoff, bombs, dead, soot, lost, ruins } = atom;
  const names = new Intl.ListFormat(i18n.language, { type: 'conjunction' });
  const nations = (ids: readonly string[]) => names.format(ids.map((id) => nationName(id, i18n.language)));
  const damage: Fact[] = [
    { label: t('conquest.atom.bombs'), value: bombs },
    { label: t('conquest.atom.dead'), value: deadText(t, dead, i18n.language) },
    ...(lost.length ? [{ label: t('conquest.atom.lost'), value: nations(lost) }] : []),
    ...(ruins.length
      ? [{ label: t('conquest.atom.ruins'), value: names.format(ruins.map((cell) => cityAt(cell)!.name)) }]
      : []),
    ...(soot > 0
      ? [{ label: t('conquest.atom.winter'), value: t(`conquest.atom.winterStage.${winterOf(atom)}`) }]
      : []),
  ];
  return (
    <section aria-labelledby="atom-world">
      <h3 id="atom-world">{t('conquest.atom.world')}</h3>
      <Facts
        facts={[
          { label: t('conquest.atom.armed'), value: nations(armedNations(game)) },
          {
            label: t('conquest.atom.standoff'),
            value: standoff
              ? t('conquest.atom.standoffValue', {
                  nation: nationName(standoff.nation, i18n.language),
                  rival: nationName(standoff.rival, i18n.language),
                  rung: standoff.rung,
                  top: MAX_BRINK,
                })
              : t('conquest.atom.quiet'),
          },
          ...(bombs > 0 ? damage : []),
        ]}
      />
      <ul className="atom-orders">
        <AtomOrder game={game} move="mediate" />
      </ul>
    </section>
  );
}
