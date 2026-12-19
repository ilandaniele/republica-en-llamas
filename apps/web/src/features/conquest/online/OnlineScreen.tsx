import { useEffect } from 'react';
import { OnlineEntry } from './OnlineEntry.js';
import { OnlineGame } from './OnlineGame.js';
import { OnlineLobby } from './OnlineLobby.js';
import { useOnlineStore } from './onlineStore.js';
import '../conquest.css';
import './online.css';

/** /conquista/online: entry, lobby or match, reconnecting to the last room after a reload. */
export default function OnlineScreen() {
  const room = useOnlineStore((s) => s.room);
  const resume = useOnlineStore((s) => s.resume);
  const disconnect = useOnlineStore((s) => s.disconnect);
  useEffect(() => {
    void resume();
    return disconnect;
  }, [resume, disconnect]);
  if (!room) return <OnlineEntry />;
  if (room.status === 'lobby') return <OnlineLobby room={room} />;
  return <OnlineGame room={room} />;
}
