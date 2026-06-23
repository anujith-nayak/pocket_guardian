import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { api } from '../lib/api';
import type { MonthlyStats, TrendPoint } from '../types';
import { getCategoryEmoji, getCategoryLabel, formatCurrency, MONTHS } from '../types';

const COLORS = ['#7c6cff','#ff6c8a','#6cffb3','#ffaa6c','#6cc4ff','#ff6cee','#c4ff6c','#6cfff0','#ffd66c','#ff996c','#6c88ff','#aa6cff'];

const tooltipStyle = {
  background: 'var(--color-surface-2)',
  border: '1px solid var(--color-border)',
  borderRadius: 8,
  fontSize: 12,
};

export function AnalyticsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [s, t] = await Promise.all([
        api.get<MonthlyStats>(`/analytics/monthly?month=${month}&year=${year}`),
        api.get<TrendPoint[]>('/analytics/trends?months=6'),
      ]);
      setStats(s);
      setTrends(t);
      setLoading(false);
    };
    load();
  }, [month]);

  const categoryData = stats
    ? Object.entries(stats.category_breakdown)
        .map(([cat, amount]) => ({ name: `${getCategoryEmoji(cat)} ${getCategoryLabel(cat)}`, value: amount, category: cat }))
        .sort((a, b) => b.value - a.value)
    : [];

  const needWantData = stats ? [
    { name: 'Needs', value: stats.needs_total, color: '#6cffb3' },
    { name: 'Wants', value: stats.wants_total, color: '#ff6c8a' },
  ] : [];

  const trendData = trends.map(t => ({
    name: MONTHS[t.month - 1],
    Spent: t.spent,
    Budget: t.budget,
  }));

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Analytics</h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Understand your spending patterns</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {MONTHS.map((name, idx) => (
          <button key={idx} onClick={() => setMonth(idx + 1)}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: month === idx + 1 ? 'var(--color-accent)' : 'var(--color-surface)',
              color: month === idx + 1 ? 'white' : 'var(--color-text-muted)',
              border: '1px solid var(--color-border)',
            }}>
            {name}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : !stats ? null : (
        <>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Spent', value: formatCurrency(stats.total_spent), color: '#ff6c8a' },
              { label: 'Needs', value: formatCurrency(stats.needs_total), color: '#6cffb3' },
              { label: 'Impulse', value: formatCurrency(stats.impulse_total), color: '#ffaa6c' },
            ].map(item => (
              <div key={item.label} className="p-4 rounded-xl text-center"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <p className="text-lg font-bold font-display" style={{ color: item.color }}>{item.value}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{item.label}</p>
              </div>
            ))}
          </div>

          {stats.total_budget > 0 && (
            <Card title="Budget Usage">
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--color-text-muted)' }}>{formatCurrency(stats.total_spent)} spent</span>
                <span style={{ color: 'var(--color-text-muted)' }}>of {formatCurrency(stats.total_budget)}</span>
              </div>
              <div className="h-4 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(stats.budget_percentage, 100)}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full"
                  style={{ background: stats.budget_percentage > 90 ? 'linear-gradient(90deg, #ff6c8a88, #ff6c8a)' : 'linear-gradient(90deg, #7c6cff88, #7c6cff)' }} />
              </div>
              <p className="text-right text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                {stats.budget_percentage.toFixed(1)}% used
              </p>
            </Card>
          )}

          {(stats.needs_total > 0 || stats.wants_total > 0) && (
            <Card title="Needs vs Wants">
              <div className="flex items-center gap-6">
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie data={needWantData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                      dataKey="value" paddingAngle={3}>
                      {needWantData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => formatCurrency(Number(v))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3 flex-1">
                  {needWantData.map(d => (
                    <div key={d.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                          <span style={{ color: 'var(--color-text)' }}>{d.name}</span>
                        </span>
                        <span style={{ color: d.color }}>{formatCurrency(d.value)}</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                        <div className="h-full rounded-full" style={{
                          width: `${(d.value / (stats.needs_total + stats.wants_total)) * 100}%`,
                          background: d.color,
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {categoryData.length > 0 && (
            <Card title="Category Breakdown">
              <div className="space-y-3">
                {categoryData.map((item, i) => (
                  <motion.div key={item.category} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}>
                    <div className="flex justify-between text-sm mb-1">
                      <span style={{ color: 'var(--color-text)' }}>{item.name}</span>
                      <span style={{ color: 'var(--color-text-muted)' }}>{formatCurrency(item.value)}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${(item.value / stats.total_spent) * 100}%` }}
                        transition={{ duration: 0.6, delay: i * 0.04 }}
                        className="h-full rounded-full"
                        style={{ background: COLORS[i % COLORS.length] }} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          )}

          {trendData.length > 0 && (
            <Card title="6-Month Trend">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={trendData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#8888aa', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8888aa', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={tooltipStyle}
                    formatter={(v: unknown, name: unknown) => [formatCurrency(Number(v)), String(name)]} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--color-text-muted)' }} />
                  <Bar dataKey="Budget" fill="#7c6cff44" radius={[4,4,0,0]} />
                  <Bar dataKey="Spent" fill="#ff6c8a" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-5"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <p className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text)' }}>{title}</p>
      {children}
    </motion.div>
  );
}

function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-8 h-8 rounded-full border-2 border-t-transparent"
        style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }} />
    </div>
  );
}
