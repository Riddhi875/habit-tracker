import { lastSevenDays, todayKey } from '../lib/dates';

// One habit: name, current streak, and a clickable 7-day strip (today is the last cell).
export default function HabitRow({ habit, onToggle, onDelete }) {
  const days = lastSevenDays();
  const today = todayKey();
  const doneToday = habit.completions.includes(today);

  return (
    <li className="habit">
      <div className="habit-head">
        <div>
          <h3>{habit.name}</h3>
          <p className="habit-sub">{doneToday ? 'Done for today' : 'Not done yet today'}</p>
        </div>
        <div className="streak" aria-label={`Current streak: ${habit.streak} days`}>
          <span className="streak-num">{habit.streak}</span>
          <span className="streak-unit">day streak</span>
        </div>
      </div>

      <div className="week" role="group" aria-label={`Last 7 days for ${habit.name}`}>
        {days.map(({ key, label }) => {
          const done = habit.completions.includes(key);
          return (
            <button
              key={key}
              type="button"
              className={`cell ${done ? 'done' : ''} ${key === today ? 'today' : ''}`}
              aria-pressed={done}
              aria-label={`${key}${done ? ', completed' : ', not completed'}`}
              onClick={() => onToggle(habit._id, key)}
            >
              <span className="cell-label">{label}</span>
              <span className="cell-mark">{done ? '✓' : ''}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className="link-danger" onClick={() => onDelete(habit._id)}>
        Delete habit
      </button>
    </li>
  );
}
