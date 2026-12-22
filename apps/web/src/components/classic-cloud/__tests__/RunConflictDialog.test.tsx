import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ClassicSave } from '@republica/game-engine';
import '../../../lib/i18n.js';

const resolveClassicConflict = vi.hoisted(() => vi.fn());
vi.mock('../../../stores/classicCloud.js', () => ({ resolveClassicConflict }));

import { RunConflictDialog } from '../RunConflictDialog.js';

const save = (overrides: Partial<ClassicSave> = {}): ClassicSave => ({
  version: 1,
  config: { seed: 1, difficulty: 'normal', presidentId: 'massa' },
  ticketId: null,
  isCounterfactual: false,
  decisions: [],
  ...overrides,
});

function open(cloud: ClassicSave) {
  render(
    <MemoryRouter>
      <RunConflictDialog
        mode="classic"
        conflict={{
          local: save(),
          cloud: { save: cloud, revision: 'r1', updatedAt: '2026-12-22T10:00:00Z' },
        }}
      />
    </MemoryRouter>,
  );
  return screen.getAllByRole('button');
}

describe('RunConflictDialog', () => {
  afterEach(() => {
    cleanup();
    resolveClassicConflict.mockClear();
  });

  it('describes both runs and keeps the chosen one', () => {
    const [local, cloud] = open(save({ config: { seed: 2, difficulty: 'normal', careerStart: 'mayor' } }));
    expect(local).toHaveTextContent(/Massa/);
    expect(cloud).toHaveTextContent(/Intendente/);
    fireEvent.click(cloud!);
    expect(resolveClassicConflict).toHaveBeenCalledWith('classic', 'cloud');
  });

  it('does not let a stray key choose for the player', () => {
    open(save());
    expect(screen.getByRole('heading')).toHaveFocus();
    for (const key of ['Enter', '1', 'Escape']) fireEvent.keyDown(document.activeElement!, { key });
    expect(resolveClassicConflict).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('keeps Shift+Tab inside from its heading', () => {
    const [, cloud] = open(save());
    fireEvent.keyDown(screen.getByRole('heading'), { key: 'Tab', shiftKey: true });
    expect(cloud).toHaveFocus();
  });

  it('does not offer a run that this version cannot replay', () => {
    const [local, cloud] = open(save({ decisions: [{ kind: 'timeout', cardId: 'removed_card' }] }));
    expect(local).toBeEnabled();
    expect(cloud).toBeDisabled();
  });
});
