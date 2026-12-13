import { useState } from 'react';

export default function HabitForm({ onAdd }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) return setProblem('Give the habit a name of at least 2 characters.');
    setBusy(true);
    try {
      await onAdd(trimmed);
      setName('');
      setProblem('');
    } catch (err) {
      setProblem(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="add" onSubmit={submit}>
      <label htmlFor="habit-name">New habit</label>
      <div className="add-row">
        <input
          id="habit-name"
          value={name}
          maxLength={60}
          placeholder="Read for 20 minutes"
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add habit'}</button>
      </div>
      {problem && <p className="field-error" role="alert">{problem}</p>}
    </form>
  );
}
