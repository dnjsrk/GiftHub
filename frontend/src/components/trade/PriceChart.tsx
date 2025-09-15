import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const data = [
  { date: '2일', value: 3820 },
  { date: '4일', value: 3860 },
  { date: '6일', value: 3800 },
  { date: '8일', value: 3600 },
  { date: '10일', value: 3750 },
  { date: '12일', value: 3650 },
  { date: '14일', value: 3420 },
  { date: '16일', value: 3800 },
];

export default function PriceChart() {
  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={160}>
        <LineChart
          data={data}
          margin={{ left: 0, right: 10, top: 10, bottom: 0 }}
        >
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: 'var(--text-3)' }}
          />
          <YAxis
            domain={[3400, 4000]}
            axisLine={false}
            tickLine={false}
            width={40}
            tick={{ fontSize: 12, fill: 'var(--text-3)' }}
          />
          <Line
            type="linear"
            dataKey="value"
            stroke="var(--primary)"
            strokeWidth={2}
            dot={{ r: 3, fill: 'var(--primary)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
