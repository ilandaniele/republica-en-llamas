import { useTranslation } from 'react-i18next';
import { MATCH_AFK_ROUNDS } from '@republica/game-engine';
import type {
  BattleSideRef,
  ConquestMatchLogEntry,
  ConquestRoomView,
  ConquestState,
} from '@republica/game-engine';
import { chronicleText } from '../chronicle.js';
import { errorText, officeName, provinceName } from '../labels.js';
import type { Translate } from '../labels.js';
import { seatName } from './onlineLabels.js';

const SHOWN = 16;

function sideName(t: Translate, side: BattleSideRef, room: ConquestRoomView): string {
  return side.seat ? seatName(room, side.seat) : t(`conquest.force.${side.force}`);
}

/** Solo news speak to the player they happened to; about anyone else they name them. */
function rivalVoice(t: Translate, name: string): Translate {
  const told = (key: string, values: object) =>
    t([key.replace('conquest.log.', 'conquest.online.log.rival.'), key], { ...values, name });
  return told as Translate;
}

function entryText(t: Translate, entry: ConquestMatchLogEntry, room: ConquestRoomView, game: ConquestState) {
  if (entry.kind === 'battle') {
    const values = {
      attacker: sideName(t, entry.attacker, room),
      defender: sideName(t, entry.defender, room),
      from: provinceName(entry.from),
      to: provinceName(entry.to),
    };
    return t(entry.won ? 'conquest.online.log.battleWon' : 'conquest.online.log.battleHeld', values);
  }
  if (entry.kind === 'war_outbreak') return t('conquest.online.log.war_outbreak');
  if (entry.kind === 'crisis') return t(`conquest.online.log.crisis.${entry.stage}`);
  if (entry.kind === 'economy') return t(`conquest.online.log.economy.${entry.shock}`);
  if (entry.kind === 'solo') {
    const isRival = entry.seat && entry.seat !== room.you;
    return chronicleText(isRival ? rivalVoice(t, seatName(room, entry.seat!)) : t, entry.entry, game);
  }
  const name = seatName(room, entry.seat);
  switch (entry.kind) {
    case 'election':
    case 'reelection': {
      const values = {
        name,
        office: officeName(t, entry.office),
        share: Math.round(entry.share),
        rival: Math.round(entry.rival),
      };
      return t(entry.won ? 'conquest.online.log.won' : 'conquest.online.log.lost', values);
    }
    case 'ousted':
      return t('conquest.online.log.ousted', { name, headline: t(`gameover.${entry.reason}.headline`) });
    case 'skipped':
      return t('conquest.online.log.skipped', { name, reason: errorText(t, entry.error, game) });
    case 'event':
      return t('conquest.online.log.event', {
        name,
        card: t(`conquest.card.${entry.cardId}.title`, { province: provinceName(entry.province) }),
      });
    default:
      return t(`conquest.online.log.${entry.kind}`, { name, rounds: MATCH_AFK_ROUNDS });
  }
}

/** Latest results first: elections, wars, battles, coups, the economy, event answers, attacks, departures, dropped actions and whatever the solo chronicle tells. */
export function OnlineLog({ room, game }: { room: ConquestRoomView; game: ConquestState }) {
  const { t } = useTranslation();
  const entries = room.match!.log.slice(-SHOWN).reverse();
  if (!entries.length) return null;
  return (
    <section className="conquest-log" aria-labelledby="online-log-title">
      <h2 id="online-log-title" className="conquest-panel-heading">
        {t('conquest.online.log')}
      </h2>
      <ol>
        {entries.map((entry, index) => (
          <li key={`${entry.turn}-${index}`} data-kind={entry.kind}>
            {entry.kind !== 'solo' && `${t('conquest.online.log.turn', { turn: entry.turn })} `}
            {entryText(t, entry, room, game)}
          </li>
        ))}
      </ol>
    </section>
  );
}
