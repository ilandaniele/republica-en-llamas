import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { BUILT_IN_EMBLEMS } from './emblem.js';
import { ACCEPTED_TYPES, EmblemImageError, emblemFromFile } from './emblemImage.js';
import type { EmblemImageProblem } from './emblemImage.js';
import { useEmblemStore } from './emblemStore.js';
import { PartyEmblem } from './PartyEmblem.js';

/** Pick a built-in emblem or a picture from the device; it stays in this browser. */
export function EmblemPicker({ color }: { color: string }) {
  const { t } = useTranslation();
  const emblem = useEmblemStore((s) => s.emblem);
  const setEmblem = useEmblemStore((s) => s.setEmblem);
  const [problem, setProblem] = useState<EmblemImageProblem | null>(null);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      setEmblem({ kind: 'picture', src: await emblemFromFile(file) });
      setProblem(null);
    } catch (error) {
      setProblem(error instanceof EmblemImageError ? error.problem : 'read');
    } finally {
      input.value = '';
    }
  };

  return (
    <section>
      <h3 className="conquest-panel-heading">{t('conquest.emblem.title')}</h3>
      <div className="conquest-emblems">
        <button
          type="button"
          className="conquest-emblem-option"
          aria-label={t('conquest.emblem.none')}
          aria-pressed={!emblem}
          onClick={() => setEmblem(null)}
        >
          <span className="conquest-swatch" style={{ background: color }} aria-hidden="true" />
        </button>
        {BUILT_IN_EMBLEMS.map((id) => (
          <button
            key={id}
            type="button"
            className="conquest-emblem-option"
            aria-label={t(`conquest.emblem.${id}`)}
            aria-pressed={emblem?.kind === 'builtin' && emblem.id === id}
            onClick={() => setEmblem({ kind: 'builtin', id })}
          >
            <PartyEmblem emblem={{ kind: 'builtin', id }} color={color} />
          </button>
        ))}
        {emblem?.kind === 'picture' && (
          <span
            className="conquest-emblem-option"
            data-current="true"
            role="img"
            aria-label={t('conquest.emblem.custom')}
          >
            <PartyEmblem emblem={emblem} color={color} />
          </span>
        )}
      </div>
      <label className="conquest-button conquest-emblem-upload">
        <span>{t('conquest.emblem.upload')}</span>
        <input type="file" className="sr-only" accept={ACCEPTED_TYPES} onChange={upload} />
      </label>
      {problem && (
        <p className="conquest-action-reason" role="alert">
          {t(`conquest.emblem.error.${problem}`)}
        </p>
      )}
      <p className="conquest-muted">{t('conquest.emblem.hint')}</p>
    </section>
  );
}
