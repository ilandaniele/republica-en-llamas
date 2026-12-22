import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useGameStore } from '../../stores/gameStore.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { PixelPortrait, type PortraitId } from '../../components/illustrations/PixelPortrait.js';
import { PaywallModal } from '../../components/PaywallModal.js';
import { usePreferencesStore } from '../../stores/preferencesStore.js';
import { crisisSecondsPerTurn } from '../../lib/crisisExpress.js';
import { HISTORICAL_SCENARIOS, partyForPresident, canPlayPresident, isFree } from '@republica/game-engine';
import { useTranslation } from 'react-i18next';

interface Archetype {
  id: PortraitId;
  name: string;
  lastName: string;
  color: string;
}

const ARCHETYPES: Archetype[] = [
  {
    id: 'nestor',
    name: 'Néstor',
    lastName: 'Kirchner',
    color: 'border-sky-500',
  },
  {
    id: 'cristina',
    name: 'Cristina',
    lastName: 'Fernández de Kirchner',
    color: 'border-blue-400',
  },
  {
    id: 'macri',
    name: 'Mauricio',
    lastName: 'Macri',
    color: 'border-yellow-400',
  },
  {
    id: 'del_cano',
    name: 'Nicolás',
    lastName: 'del Caño',
    color: 'border-red-500',
  },
  {
    id: 'ingeniero',
    name: 'Javier',
    lastName: 'Milei',
    color: 'border-blue-500',
  },
  {
    id: 'populista',
    name: 'Sergio',
    lastName: 'Massa',
    color: 'border-crimson-500',
  },
  {
    id: 'kicillof',
    name: 'Axel',
    lastName: 'Kicillof',
    color: 'border-sky-400',
  },
  {
    id: 'grabois',
    name: 'Juan',
    lastName: 'Grabois',
    color: 'border-emerald-500',
  },
  {
    id: 'tecnocrata',
    name: 'Patricia',
    lastName: 'Bullrich',
    color: 'border-yellow-500',
  },
  {
    id: 'izquierda',
    name: 'Myriam',
    lastName: 'Bregman',
    color: 'border-red-600',
  },
  {
    id: 'federal',
    name: 'Juan',
    lastName: 'Schiaretti',
    color: 'border-blue-400',
  },
  {
    id: 'corporativo',
    name: 'Horacio',
    lastName: 'Larreta',
    color: 'border-sky-400',
  },
];

function ArchetypeCard({
  archetype,
  selected,
  onSelect,
}: {
  archetype: Archetype;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  const party = partyForPresident(archetype.id)!;
  return (
    <m.button
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      aria-pressed={selected}
      className={`relative w-full rounded-xl border-2 p-6 text-left transition-all duration-200 ${archetype.color} ${
        selected
          ? 'bg-navy-700 shadow-lg shadow-gold-500/20 ring-2 ring-gold-400'
          : 'hover:bg-navy-750 bg-navy-800'
      }`}
    >
      {/* President portrait */}
      <div className="mb-3 flex justify-center">
        <PixelPortrait id={archetype.id} px={120} />
      </div>

      {/* Name */}
      <div className="mb-4 text-center">
        <p className="font-sans text-xl font-bold leading-snug text-smoke-100">
          {archetype.name} {archetype.lastName}
        </p>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-smoke-500">
          {t(`president.${archetype.id}.title`)}
        </p>
      </div>

      <p className="mb-3 text-center font-mono text-xs text-gold-400">
        {t(`party.${party}.label`)} · {t(`party.${party}.agenda`)}
      </p>
      {/* Description */}
      <p className="mb-4 text-center font-mono text-lg italic leading-snug text-smoke-300">
        {t(`president.${archetype.id}.description`)}
      </p>

      {/* Stats */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 rounded border border-emerald-800 bg-emerald-900/30 px-3 py-2">
          <span className="font-mono text-xs font-bold text-emerald-400">+</span>
          <span className="font-mono text-xs text-emerald-300">{t(`president.${archetype.id}.bonus`)}</span>
        </div>
        <div className="flex items-center gap-2 rounded border border-crimson-800 bg-crimson-900/30 px-3 py-2">
          <span className="font-mono text-xs font-bold text-crimson-400">−</span>
          <span className="font-mono text-xs text-crimson-300">
            {t(`president.${archetype.id}.weakness`)}
          </span>
        </div>
      </div>

      {/* Selected indicator */}
      {selected && (
        <m.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-gold-400 text-xs font-bold text-navy-900"
        >
          ✓
        </m.div>
      )}
    </m.button>
  );
}

export default function PresidentSelectScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const setPresidentId = useGameStore((s) => s.setPresidentId);
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const crisisSeconds = crisisSecondsPerTurn(usePreferencesStore((s) => s.extendedTime));
  const careerStart = useGameStore((s) => s.careerStart);
  const setCrisisExpress = useGameStore((s) => s.setCrisisExpress);
  const scenarioId = useGameStore((s) => s.scenarioId);
  const setScenario = useGameStore((s) => s.setScenario);
  const [selected, setSelected] = useState<string>('populista');
  const [paywall, setPaywall] = useState<{
    entitlement: 'presidents_pack' | 'mode_crisis_express';
    trigger: string;
  } | null>(null);
  const { hasEntitlement, entitlements } = useEntitlements();

  const canPlay = (archetypeId: string) => {
    return canPlayPresident(archetypeId, entitlements);
  };

  const canUseCrisisExpress = hasEntitlement('mode_crisis_express') || hasEntitlement('full_access');

  const handleSelect = (id: string) => {
    if (!canPlay(id)) {
      setPaywall({ entitlement: 'presidents_pack', trigger: 'president_select' });
      return;
    }
    setSelected(id);
  };

  const handleToggleCrisisExpress = () => {
    if (!canUseCrisisExpress && !isCrisisExpress) {
      setPaywall({ entitlement: 'mode_crisis_express', trigger: 'president_select' });
      return;
    }
    setCrisisExpress(!isCrisisExpress);
  };

  const handleConfirm = () => {
    if (!canPlay(selected)) {
      setPaywall({ entitlement: 'presidents_pack', trigger: 'president_select' });
      return;
    }
    setPresidentId(selected);
    navigate('/game');
  };

  const selectedArchetype =
    ARCHETYPES.find((a) => a.id === selected) ?? ARCHETYPES.find((a) => a.id === 'populista')!;

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="ui-screen flex min-h-screen flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-5xl">
        {/* Historical scenario badge */}
        {scenarioId && (
          <div className="pixel-border-gold mb-6 bg-navy-800 px-3 py-2 text-center font-serif text-sm tracking-wide text-gold-400">
            {t('presidentSelect.scenario', { scenario: t(HISTORICAL_SCENARIOS[scenarioId].labelKey) })}
          </div>
        )}

        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-smoke-500">
            {t('presidentSelect.eyebrow')}
          </p>
          <h1 className="mb-3 font-serif text-base font-black leading-relaxed text-smoke-100 sm:text-xl">
            {t('presidentSelect.title')}
          </h1>
          <p className="mx-auto max-w-lg text-sm text-smoke-400">{t('presidentSelect.intro')}</p>
        </div>

        {/* Archetype grid */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...ARCHETYPES]
            .sort((a, b) => Number(isFree(b.id)) - Number(isFree(a.id)))
            .map((a) => {
              const locked = !canPlay(a.id);
              return (
                <div key={a.id} className="relative">
                  <ArchetypeCard
                    archetype={a}
                    selected={selected === a.id}
                    onSelect={() => handleSelect(a.id)}
                  />
                  {isFree(a.id) && (
                    <span className="pointer-events-none absolute left-3 top-3 rounded bg-emerald-900 px-2 py-1 text-sm text-emerald-200">
                      {t('presidentSelect.free')}
                    </span>
                  )}
                  {locked && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-navy-900/70">
                      <span className="text-3xl">🔒</span>
                      <span className="mt-1 font-mono text-xs text-gold-400">{t('store.fullAccess')}</span>
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {/* Crisis Express toggle */}
        <m.div
          hidden={Boolean(careerStart)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-4"
        >
          <button
            type="button"
            aria-pressed={isCrisisExpress}
            onClick={handleToggleCrisisExpress}
            className={`flex w-full items-center justify-between rounded-xl border-2 px-5 py-4 transition-all duration-200 ${
              isCrisisExpress
                ? 'border-crimson-500 bg-crimson-900/50 shadow-lg shadow-crimson-500/20'
                : 'border-navy-600 bg-navy-800 hover:border-navy-400'
            }`}
          >
            <div className="text-left">
              <p
                className={`font-mono text-sm font-bold uppercase tracking-widest ${isCrisisExpress ? 'text-crimson-300' : 'text-smoke-400'}`}
              >
                ⚡ Crisis Express{' '}
                {!canUseCrisisExpress && (
                  <span className="ml-2 text-gold-400">🔒 {t('store.fullAccess')}</span>
                )}
              </p>
              <p className="mt-0.5 font-mono text-xs text-smoke-500">
                {t('presidentSelect.crisisExpress', { seconds: crisisSeconds })}
              </p>
            </div>
            <div
              className={`flex h-6 w-10 items-center rounded-full border-2 transition-all duration-200 ${
                isCrisisExpress
                  ? 'justify-end border-crimson-400 bg-crimson-500'
                  : 'justify-start border-navy-500 bg-navy-700'
              }`}
            >
              <div className="mx-0.5 h-4 w-4 rounded-full bg-smoke-100" />
            </div>
          </button>
        </m.div>

        {/* Confirm button */}
        <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <button
            onClick={handleConfirm}
            className="w-full rounded-xl bg-gold-400 px-6 py-4 font-serif text-sm font-bold uppercase leading-relaxed tracking-wide text-navy-900 shadow-lg transition-colors hover:bg-gold-300"
          >
            {t('presidentSelect.confirm', {
              name: `${selectedArchetype.name} ${selectedArchetype.lastName}`,
            })}{' '}
            →
          </button>
        </m.div>

        <button
          onClick={() => {
            setScenario(null);
            navigate('/');
          }}
          className="mt-3 w-full py-2 font-mono text-xs text-smoke-500 hover:text-smoke-300"
        >
          ← {t('common.backHome')}
        </button>
      </div>

      {/* Paywall modal */}
      {paywall && (
        <PaywallModal
          entitlement={paywall.entitlement}
          triggerPoint={paywall.trigger}
          onClose={() => setPaywall(null)}
        />
      )}
    </m.div>
  );
}
