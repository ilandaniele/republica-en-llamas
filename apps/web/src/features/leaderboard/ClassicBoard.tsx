import { useState } from 'react';
import { DAILY_LEADERBOARD, useLeaderboard } from '../../hooks/useLeaderboard.js';
import { Board } from './Board.js';
import { FilterButtons } from './FilterButtons.js';

const DIFFICULTY_FILTERS = [
  { id: '', label: 'Todos' },
  { id: DAILY_LEADERBOARD, label: 'Desafío de hoy' },
  { id: 'easy', label: 'Fácil' },
  { id: 'normal', label: 'Normal' },
  { id: 'hard', label: 'Difícil' },
  { id: 'crisis', label: 'Crisis' },
];

export function ClassicBoard() {
  const [difficulty, setDifficulty] = useState('');
  const { data, isLoading, error } = useLeaderboard(difficulty || undefined);
  return (
    <>
      <FilterButtons
        label="Dificultad"
        options={DIFFICULTY_FILTERS}
        value={difficulty}
        onChange={setDifficulty}
      />
      <Board
        entries={data}
        isLoading={isLoading}
        error={error}
        renderDetail={(entry) => (
          <>
            <span className="w-16 font-mono text-xs text-smoke-500">{entry.difficulty}</span>
            <span className={`text-lg ${entry.is_win ? 'opacity-100' : 'opacity-20'}`}>👑</span>
          </>
        )}
      />
    </>
  );
}
