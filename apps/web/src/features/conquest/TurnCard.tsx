import { useTranslation } from 'react-i18next';
import { currentWorldCard } from '@republica/game-engine';
import type { ConquestState, EventCard } from '@republica/game-engine';
import { useConquestStore } from './conquestStore.js';
import { EventCardModal } from './EventCardModal.js';
import { PresidentialCardModal } from './presidency/PresidentialCardModal.js';
import { TurnBand } from './TurnBand.js';
import type { Deal } from './turnDeal.js';
import { WorldCardDialog } from './world/WorldCardDialog.js';
import { standingOf } from './world/worldLabels.js';

interface TurnCardProps {
  game: ConquestState;
  nationalCard: EventCard | null;
  deal: Deal;
}

/** The card to answer now: what the living world brings, then the province's, then the presidential one. */
export function TurnCard({ game, nationalCard, deal }: TurnCardProps) {
  const { t } = useTranslation();
  const act = useConquestStore((s) => s.act);
  const header = <TurnBand turn={game.turn} deal={deal} who={standingOf(t, game)} />;
  const worldCard = currentWorldCard(game);
  if (worldCard) {
    return <WorldCardDialog key={deal.key} game={game} card={worldCard} header={header} />;
  }
  if (game.pendingEvent) {
    return <EventCardModal key={deal.key} game={game} header={header} />;
  }
  return (
    nationalCard && (
      <PresidentialCardModal
        key={deal.key}
        card={nationalCard}
        game={game.presidency!.game}
        session
        header={header}
        onDecide={(decision) => act({ type: 'presidential_decision', decision })}
      />
    )
  );
}
