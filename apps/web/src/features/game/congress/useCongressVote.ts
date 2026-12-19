import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSounds } from '../../../hooks/useSounds.js';
import type { Seat, VoteStatus } from './congressData.js';

const VOTING_MS = 2400;
const RESULT_PAUSE_MS = 240;
const FRAME_MS = 32;
const SOUND_GAP_MS = 80;

interface ScheduledVote {
  seatIndex: number;
  status: VoteStatus;
  delay: number;
}

interface RunningVote {
  schedule: ScheduledVote[];
  votes: VoteStatus[];
  index: number;
  startedAt: number;
  lastSoundAt: number;
  onFinished: () => void;
}

const BLOC_ORDER: Seat['bloc'][] = ['hardOpposition', 'softOpposition', 'independent', 'government'];

function buildVoteSchedule(seats: Seat[], statuses: VoteStatus[]): ScheduledVote[] {
  const order = BLOC_ORDER.flatMap((bloc) => seats.filter((seat) => seat.bloc === bloc));
  return order.map((seat, index) => ({
    seatIndex: seat.index,
    status: statuses[seat.index] ?? 'absent',
    delay: (index * VOTING_MS) / Math.max(1, order.length - 1),
  }));
}

export function useCongressVote() {
  const [seatVotes, setSeatVotes] = useState<VoteStatus[]>([]);
  const runningRef = useRef<RunningVote | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { playVoteTick } = useSounds();
  const soundRef = useRef(playVoteTick);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    soundRef.current = playVoteTick;
  }, [playVoteTick]);

  const cancelVoting = useCallback(() => {
    if (intervalRef.current !== null) clearInterval(intervalRef.current);
    intervalRef.current = null;
    runningRef.current = null;
  }, []);

  useEffect(() => cancelVoting, [cancelVoting]);

  const finishVoting = useCallback(() => {
    const running = runningRef.current;
    if (!running) return;
    cancelVoting();
    for (const vote of running.schedule) running.votes[vote.seatIndex] = vote.status;
    setSeatVotes([...running.votes]);
    running.onFinished();
  }, [cancelVoting]);

  const startVoting = useCallback(
    (seats: Seat[], statuses: VoteStatus[], onFinished: () => void) => {
      if (runningRef.current) return;
      const running: RunningVote = {
        schedule: buildVoteSchedule(seats, statuses),
        votes: seats.map(() => 'pending'),
        index: 0,
        startedAt: performance.now(),
        lastSoundAt: 0,
        onFinished,
      };
      runningRef.current = running;
      setSeatVotes([...running.votes]);
      if (reducedMotion) {
        finishVoting();
        return;
      }
      intervalRef.current = setInterval(() => {
        if (runningRef.current !== running) return;
        const elapsed = performance.now() - running.startedAt;
        const previousIndex = running.index;
        while (running.index < running.schedule.length && running.schedule[running.index]!.delay <= elapsed) {
          const vote = running.schedule[running.index++]!;
          running.votes[vote.seatIndex] = vote.status;
        }
        if (running.index !== previousIndex) {
          setSeatVotes([...running.votes]);
          if (elapsed - running.lastSoundAt >= SOUND_GAP_MS) {
            running.lastSoundAt = elapsed;
            soundRef.current(running.schedule[running.index - 1]!.status === 'yes' ? 440 : 180);
          }
        }
        if (elapsed >= VOTING_MS + RESULT_PAUSE_MS) finishVoting();
      }, FRAME_MS);
    },
    [reducedMotion, finishVoting],
  );

  return { seatVotes, startVoting, finishVoting };
}
