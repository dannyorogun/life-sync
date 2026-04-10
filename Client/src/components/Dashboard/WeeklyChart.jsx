import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { format, parseISO } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-xl text-sm">
        <p className="text-slate-400 mb-1">{label}</p>
        <p className="text-white font-semibold">{payload[0].value} habits</p>
        {payload[1] && <p className="text-blue-400">{payload[1].value}m logged</p>}
      </div>
    );
  }
  return null;
};

export default function WeeklyChart({ data }) {
  const today = new Date().toISOString().split('T')[0];

  const chartData = data.map((d) => ({
    ...d,
    label: format(parseISO(d.date), 'EEE'),
    isToday: d.date === today,
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: '#64748b', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59,130,246,0.08)' }} />
        <Bar dataKey="completed" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {chartData.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.isToday ? 'url(#todayGradient)' : '#334155'}
            />
          ))}
        </Bar>
        <defs>
          <linearGradient id="todayGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  );
}
