import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const weekday = (key) => new Date(`${key}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });

export default function WeeklyChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.completed, 0);
  const possible = data.reduce((sum, d) => sum + d.total, 0);
  const rate = possible ? Math.round((total / possible) * 100) : 0;

  return (
    <section className="panel" aria-labelledby="weekly-title">
      <div className="panel-head">
        <h2 id="weekly-title">This week</h2>
        <p>{possible ? `${total} of ${possible} check-ins done (${rate}%)` : 'Add a habit to see your week.'}</p>
      </div>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#d6dedb" />
            <XAxis dataKey="date" tickFormatter={weekday} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip
              labelFormatter={weekday}
              formatter={(value, _name, item) => [`${value} of ${item.payload.total}`, 'Completed']}
              cursor={{ fill: '#e3ebe8' }}
            />
            <Bar dataKey="completed" fill="#0f6e5a" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
