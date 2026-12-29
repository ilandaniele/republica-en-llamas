import { Suspense, lazy, useRef } from 'react';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { Modal } from '../../../components/Modal.js';
import { panelTitle } from './panels.js';
import { useWorldStore } from './worldStore.js';
import type { OpenPanel } from './worldStore.js';
import './worldPanel.css';

const PANELS: Record<OpenPanel, ComponentType<{ game: ConquestState }>> = {
  help: lazy(() => import('../help/HelpPanel.js')),
  campaign: lazy(() => import('../campaign/CampaignDrawer.js')),
  options: lazy(() => import('../options/OptionsPanel.js')),
  actions: lazy(() => import('./actions/ActionsDrawer.js')),
  turn: lazy(() => import('./TurnDrawer.js')),
  province: lazy(() => import('./ProvinceDrawer.js')),
  self: lazy(() => import('./self/SelfPanel.js')),
  paper: lazy(() => import('./paper/PaperPanel.js')),
  forces: lazy(() => import('./forces/ForcesPanel.js')),
  science: lazy(() => import('./science/SciencePanel.js')),
  nations: lazy(() => import('./nations/NationsPanel.js')),
  government: lazy(() => import('./government/GovernmentPanel.js')),
};

/** Holds the open drawer: a window over the map on a desk, a sheet from the bottom on a phone. */
export function WorldPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const panel = useWorldStore((s) => s.panel);
  const open = useWorldStore((s) => s.open);
  const closeButton = useRef<HTMLButtonElement>(null);
  if (!panel) return null;
  const Panel = PANELS[panel];
  const close = () => open(null);
  return (
    <div className="world-panel-backdrop">
      <button
        type="button"
        className="world-panel-scrim"
        tabIndex={-1}
        onClick={close}
        aria-label={t('conquest.world.ui.close')}
      />
      <Modal
        className="world-panel"
        data-panel={panel}
        aria-labelledby="world-panel-title"
        initialFocusRef={closeButton}
        onEscape={close}
      >
        <header className="world-panel-bar">
          <h2 id="world-panel-title">{t(panelTitle(game, panel))}</h2>
          <button
            ref={closeButton}
            type="button"
            className="conquest-icon-button"
            onClick={close}
            aria-label={t('conquest.world.ui.close')}
          >
            <Icon name="x" />
          </button>
        </header>
        <div className="world-panel-body">
          <Suspense fallback={<p className="world-panel-loading">{t('conquest.world.ui.loading')}</p>}>
            <Panel game={game} />
          </Suspense>
        </div>
      </Modal>
    </div>
  );
}
