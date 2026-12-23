import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import type { VarSnapshot } from '../../../stores/gameStore.js';
import { Meter } from './Meter.js';
import type { FlashMap } from './useFlashMap.js';

interface PoliticalSectionProps {
  political: GameState['political'];
  prevSnapshot: VarSnapshot | null;
  flashMap: FlashMap;
}

export function PoliticalSection({ political, prevSnapshot, flashMap }: PoliticalSectionProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-3">
      <p className="text-smoke-300">{t('indicators.section.political')}</p>
      <Meter
        label={t('meter.popularity')}
        value={political.popularity}
        prevValue={prevSnapshot?.popularity}
        color="bg-blue-500"
        icon="star"
        flashDir={flashMap['popularity']}
      />
      <Meter
        label={t('meter.socialStability')}
        value={political.socialStability}
        prevValue={prevSnapshot?.socialStability}
        color="bg-emerald-500"
        icon="scale"
        flashDir={flashMap['socialStability']}
      />
      <Meter
        label={t('meter.mediaCredibility')}
        value={political.mediaCredibility}
        color="bg-purple-500"
        icon="tv"
      />
      {political.presidentialSecurity !== undefined && (
        <Meter
          label={t('meter.presidentialSecurity')}
          value={political.presidentialSecurity}
          color="bg-celeste-500"
          icon="shield"
        />
      )}
      <div className="flex justify-between">
        <span className="text-smoke-300">{t('meter.emergencyDecrees')}</span>
        <span className={political.emergencyDecreesUsed > 2 ? 'text-crimson-400' : 'text-smoke-200'}>
          {political.emergencyDecreesUsed}
        </span>
      </div>
    </div>
  );
}
