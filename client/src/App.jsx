import { useCallback, useEffect, useState } from 'react';
import HabitForm from './components/HabitForm.jsx';
import HabitRow from './components/HabitRow.jsx';
import WeeklyChart from './components/WeeklyChart.jsx';
import * as api from './lib/api';

export default function App() {
  const [habits, setHabits] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Reload habits and the weekly chart together so streaks and chart never disagree.
  const refresh = useCallback(async () => {
    try {
      const [h, w] = await Promise.all([api.getHabits(), api.getWeekly()]);
      setHabits(h);
      setWeekly(w);
      setError('');
    } catch (err) {
      setError(`Could not load your habits: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Wrap an API action: run it, then refresh; surface any error in the banner.
  const run = (action) => async (...args) => {
    try {
      await action(...args);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const addHabit = async (name) => {
    await api.createHabit(name); // errors bubble up to the form so it can show them inline
    await refresh();
  };

  return (
    <main className="shell">
      <header className="top">
        <h1>Habit Tracker</h1>
        <p>Check in each day. Keep the streak going.</p>
      </header>

      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <div className="layout">
        <section aria-labelledby="habits-title">
          <h2 id="habits-title" className="sr-only">Your habits</h2>
          <HabitForm onAdd={addHabit} />
          {loading ? (
            <p className="empty">Loading your habits…</p>
          ) : habits.length === 0 ? (
            <p className="empty">No habits yet. Add your first one above and check in today.</p>
          ) : (
            <ul className="habits">
              {habits.map((h) => (
                <HabitRow key={h._id} habit={h} onToggle={run(api.toggleHabit)} onDelete={run(api.deleteHabit)} />
              ))}
            </ul>
          )}
        </section>

        <WeeklyChart data={weekly} />
      </div>
    </main>
  );
}
