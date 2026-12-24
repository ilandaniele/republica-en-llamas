import { useTranslation } from 'react-i18next';
import { LOBBY_COST } from '@republica/game-engine';
import type { ConquestState, Faith } from '@republica/game-engine';
import { OrderButton } from '../OrderButton.js';

/** The two ways to take a bill to the floor. */
export function SendBill({
  game,
  bill,
  faith,
  onSent,
}: {
  game: ConquestState;
  bill: string;
  faith?: Faith;
  onSent: () => void;
}) {
  const { t } = useTranslation();
  const action = { type: 'send_bill', bill, ...(faith && { faith }) } as const;
  return (
    <div className="gov-send">
      <OrderButton game={game} action={action} tone="primary" onDone={onSent}>
        {t('conquest.world.government.send')}
      </OrderButton>
      <OrderButton game={game} action={{ ...action, lobby: true }} cost={LOBBY_COST} onDone={onSent}>
        {t('conquest.world.government.sendLobby')}
      </OrderButton>
    </div>
  );
}
