import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PlusCircle, TrendingUp, TrendingDown, Wallet, Target, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { api } from '../lib/api';
import type { MonthlyStats, Expense, Goal, Debt } from '../types';
import { formatCurrency, getCategoryEmoji, getCategoryLabel, MONTHS } from '../types';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [trends, setTrends] = useState<{ month: number; year: number; spent: number; budget: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  useEffect(() => {
    const load = async () => {
      try {
        const [statsData, expensesData, goalsData, debtsData, trendsData] = await Promise.all([
          api.get<MonthlyStats>(`/analytics/monthly?month=${month}&year=${year}`),
          api.get<Expense[]>(`/expenses?month=${month}&year=${year}&limit=5`),
          api.get<Goal[]>('/goals'),
          api.get<Debt[]>('/debts'),
          api.get<{ month: number; year: number; spent: number; budget: number }[]>('/analytics/trends'),
        ]);
        setStats(statsData);
        setExpenses(expensesData);
        setGoals(goalsData.filter(g => !g.is_completed).slice(0, 3));
        setDebts(debtsData.filter(d => !d.is_settled).slice(0, 3));
        setTrends(trendsData);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) return <PageLoader />;

  const budgetPct = stats?.budget_percentage || 0;
  const budgetColor = budgetPct > 90 ? '#ff6c8a' : budgetPct > 70 ? '#ffaa6c' : '#6cffb3';

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{greeting()},</p>
        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>
          {user?.name} 👋
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          {MONTHS[month - 1]} {year} — let's see how you're doing
        </p>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: 'Monthly Budget', value: formatCurrency(stats?.total_budget || 0), icon: Wallet, color: '#7c6cff', sub: 'Set for this month' },
          { label: 'Total Spent', value: formatCurrency(stats?.total_spent || 0), icon: TrendingDown, color: budgetColor, sub: `${budgetPct.toFixed(0)}% of budget` },
          { label: 'Remaining', value: formatCurrency(stats?.remaining || 0), icon: TrendingUp, color: '#6cffb3', sub: 'Left to spend' },
          { label: 'Active Goals', value: goals.length, icon: Target, color: '#ff6c8a', sub: 'In progress' },
        ].map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl p-4"
            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{card.label}</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: `${card.color}20` }}>
                <card.icon size={14} style={{ color: card.color }} />
              </div>
            </div>
            <p className="text-xl font-bold font-display" style={{ color: 'var(--color-text)' }}>{card.value}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Budget progress */}
      {stats && stats.total_budget > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="rounded-2xl p-5"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Budget Usage</p>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {formatCurrency(stats.total_spent)} of {formatCurrency(stats.total_budget)}
              </p>
            </div>
            {budgetPct > 90 && (
              <div className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg"
                style={{ background: '#ff6c8a20', color: '#ff6c8a' }}>
                <AlertCircle size={12} />
                <span>Over 90%!</span>
              </div>
            )}
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(budgetPct, 100)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${budgetColor}88, ${budgetColor})` }} />
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <span>0%</span><span>{budgetPct.toFixed(1)}%</span><span>100%</span>
          </div>
        </motion.div>
      )}

      {/* Trend chart */}
      {trends.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="rounded-2xl p-5"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <p className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text)' }}>Spending Trend</p>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="spent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c6cff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c6cff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: '#8888aa', fontSize: 11 }}
                tickFormatter={(m: number) => MONTHS[m - 1]} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: 12, color: 'var(--color-text)', fontSize: 12 }}
                formatter={(val: unknown) => [formatCurrency(val as number), 'Spent']} />
              <Area type="monotone" dataKey="spent" stroke="#7c6cff" fill="url(#spent)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Two columns */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Recent expenses */}
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
          className="rounded-2xl p-5"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Recent Expenses</p>
            <Link to="/expenses" className="text-xs" style={{ color: 'var(--color-accent)' }}>View all</Link>
          </div>
          {expenses.length === 0 ? (
            <EmptyState icon="💸" text="No expenses yet" sub="Start tracking your spending" />
          ) : (
            <div className="space-y-3">
              {expenses.map(e => (
                <div key={e.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                    style={{ background: 'var(--color-surface-2)' }}>
                    {getCategoryEmoji(e.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                      {e.description || getCategoryLabel(e.category)}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {e.is_impulse && <span className="ml-1" style={{ color: '#ffaa6c' }}>• impulse</span>}
                    </p>
                  </div>
                  <p className="text-sm font-semibold flex-shrink-0" style={{ color: e.is_need ? '#6cffb3' : '#ff6c8a' }}>
                    -{formatCurrency(e.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
          <Link to="/expenses"
            className="mt-4 flex items-center gap-2 text-xs font-medium py-2 px-3 rounded-xl w-full justify-center"
            style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>
            <PlusCircle size={13} /> Add Expense
          </Link>
        </motion.div>

        {/* Goals */}
        <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl p-5"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Savings Goals</p>
            <Link to="/goals" className="text-xs" style={{ color: 'var(--color-accent)' }}>View all</Link>
          </div>
          {goals.length === 0 ? (
            <EmptyState icon="🎯" text="No goals yet" sub="Set a target to work towards" />
          ) : (
            <div className="space-y-3">
              {goals.map(g => {
                const pct = Math.min((g.current_amount / g.target_amount) * 100, 100);
                return (
                  <div key={g.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{g.emoji || '🎯'}</span>
                        <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{g.name}</p>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{pct.toFixed(0)}%</p>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg, #7c6cff, #6cffb3)' }} />
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      {formatCurrency(g.current_amount)} / {formatCurrency(g.target_amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Debts */}
      {debts.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
          className="rounded-2xl p-5"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Outstanding Debts</p>
            <Link to="/debts" className="text-xs" style={{ color: 'var(--color-accent)' }}>View all</Link>
          </div>
          <div className="space-y-3">
            {debts.map(d => (
              <div key={d.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                    style={{ background: d.is_owed_to_me ? '#6cffb320' : '#ff6c8a20' }}>
                    {d.person_name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{d.person_name}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {d.is_owed_to_me ? 'owes you' : 'you owe'}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold"
                  style={{ color: d.is_owed_to_me ? '#6cffb3' : '#ff6c8a' }}>
                  {d.is_owed_to_me ? '+' : '-'}{formatCurrency(d.amount)}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function EmptyState({ icon, text, sub }: { icon: string; text: string; sub: string }) {
  return (
    <div className="text-center py-6">
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{text}</p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{sub}</p>
    </div>
  );
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-8 h-8 rounded-full border-2 border-t-transparent"
        style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }} />
    </div>
  );
}
