import type { ConquestState } from '@republica/game-engine';
import { Campaign } from './Campaign.js';

export default function CampaignDrawer({ game }: { game: ConquestState }) {
  return <Campaign game={game} hasRoad />;
}
