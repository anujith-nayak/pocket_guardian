import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { api } from '../lib/api';
import type { Budget, CategoryBudget, MonthlyStats } from '../types';
import { CATEGORIES, getCategoryEmoji, getCategoryLabel, formatCurrency } from '../types';

export function BudgetsPage() {
  const now = new Date();
  const [month] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const [budget, setBudget] = useState<Budget | null>(null);
  const [catBudgets, setCatBudgets] = useState<CategoryBudget[]>([]);
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showCatForm, setShowCatForm] = useState(false);

  const budgetForm = useForm<{ total_budget: number }>({
    defaultValues: { total_budget: 0 },
  });

  const catForm = useForm<{ category: string; budget_amount: number }>({
    defaultValues: { category: 'food', budget_amount: 0 },
  });

  const load = async () => {
    const [budgetData, catData, statsData] = await Promise.all([
      api.get<Budget | null>(`/budgets/${month}/${year}`).catch(() => null),
      api.get<CategoryBudget[]>(`/budgets/categories/${month}/${year}`),
      api.get<MonthlyStats>(`/analytics/monthly?month=${month}&year=${year}`),
    ]);
    setBudget(budgetData);
    setCatBudgets(catData);
    setStats(statsData);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const saveBudget = async (data: { total_budget: number }) => {
    await api.post('/budgets/', { ...data, month, year });
    await load();
    setShowBudgetForm(false);
  };

  const saveCatBudget = async (data: { category: string; budget_amount: number }) => {
    await api.post('/budgets/categories/', { ...data, month, year });
    await load();
    setShowCatForm(false);
    catForm.reset({ category: 'food', budget_amount: 0 });
  };

  const deleteCatBudget = async (id: number) => {
    await api.delete(`/budgets/categories/${id}`);
    setCatBudgets(prev => prev.filter(cb => cb.id !== id));
  };

  if (loading) return <Spinner />;

  const budgetPct = stats ? Math.min((stats.total_spent / (stats.total_budget || 1)) * 100, 100) : 0;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Budgets</h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {months[month - 1]} {year}
        </p>
      </div>

      {/* Monthly budget card */}
      <div className="rounded-2xl p-5" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Monthly Budget</p>
          <button onClick={() => { setShowBudgetForm(true); budgetForm.setValue('total_budget', budget?.total_budget || 0); }}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg"
            style={{ background: 'var(--color-accent)', color: 'white' }}>
            <Edit2 size={12} />
            {budget ? 'Edit' : 'Set Budget'}
          </button>
        </div>

        {budget ? (
          <>
            <div className="flex justify-between mb-2">
              <p className="text-3xl font-bold font-display" style={{ color: 'var(--color-text)' }}>
                {formatCurrency(budget.total_budget)}
              </p>
              <div className="text-right">
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Spent</p>
                <p className="text-lg font-bold" style={{ color: '#ff6c8a' }}>
                  {formatCurrency(stats?.total_spent || 0)}
                </p>
              </div>
            </div>
            <div className="h-3 rounded-full overflow-hidden mb-2" style={{ background: 'var(--color-surface-2)' }}>
              <motion.div
                initial={{ width: 0 }} animate={{ width: `${budgetPct}%` }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full"
                style={{
                  background: budgetPct > 90
                    ? 'linear-gradient(90deg, #ff6c8a88, #ff6c8a)'
                    : 'linear-gradient(90deg, #7c6cff88, #7c6cff)',
                }} />
            </div>
            <div className="flex justify-between text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <span>Used: {budgetPct.toFixed(0)}%</span>
              <span>Remaining: {formatCurrency(budget.total_budget - (stats?.total_spent || 0))}</span>
            </div>
          </>
        ) : (
          <p className="text-sm py-4 text-center" style={{ color: 'var(--color-text-muted)' }}>
            No budget set for this month
          </p>
        )}
      </div>

      {/* Category budgets */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Category Budgets</p>
          <button onClick={() => setShowCatForm(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg"
            style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}>
            <Plus size={12} />
            Add
          </button>
        </div>

        {catBudgets.length === 0 ? (
          <div className="text-center py-8 rounded-2xl" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No category budgets set</p>
          </div>
        ) : (
          <div className="space-y-3">
            {catBudgets.map(cb => {
              const spent = stats?.category_breakdown[cb.category] || 0;
              const pct = Math.min((spent / cb.budget_amount) * 100, 100);
              const color = pct > 90 ? '#ff6c8a' : pct > 70 ? '#ffaa6c' : '#6cffb3';
              return (
                <motion.div key={cb.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="p-4 rounded-xl" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getCategoryEmoji(cb.category)}</span>
                      <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                        {getCategoryLabel(cb.category)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                        {formatCurrency(spent)} / {formatCurrency(cb.budget_amount)}
                      </p>
                      <button onClick={() => deleteCatBudget(cb.id)}
                        className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-red-500/10">
                        <Trash2 size={12} style={{ color: '#ff6c8a' }} />
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full rounded-full"
                      style={{ background: color }} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Budget form modal */}
      {showBudgetForm && (
        <ModalOverlay onClose={() => setShowBudgetForm(false)}>
          <h2 className="text-lg font-bold mb-5 font-display" style={{ color: 'var(--color-text)' }}>
            Set Monthly Budget
          </h2>
          <form onSubmit={budgetForm.handleSubmit(saveBudget)} className="space-y-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Budget Amount (₹)</label>
              <input {...budgetForm.register('total_budget', { valueAsNumber: true })}
                type="number" placeholder="5000" className="form-input" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--color-accent)', color: 'white' }}>
              Save Budget
            </button>
          </form>
        </ModalOverlay>
      )}

      {/* Category form modal */}
      {showCatForm && (
        <ModalOverlay onClose={() => setShowCatForm(false)}>
          <h2 className="text-lg font-bold mb-5 font-display" style={{ color: 'var(--color-text)' }}>
            Add Category Budget
          </h2>
          <form onSubmit={catForm.handleSubmit(saveCatBudget)} className="space-y-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Category</label>
              <select {...catForm.register('category')} className="form-input">
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Budget Amount (₹)</label>
              <input {...catForm.register('budget_amount', { valueAsNumber: true })}
                type="number" placeholder="500" className="form-input" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold"
              style={{ background: 'var(--color-accent)', color: 'white' }}>
              Add Category Budget
            </button>
          </form>
        </ModalOverlay>
      )}
    </div>
  );
}

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ y: 40 }} animate={{ y: 0 }}
        className="w-full max-w-md rounded-2xl p-6"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        <div className="flex justify-end mb-2">
          <button onClick={onClose}><X size={18} style={{ color: 'var(--color-text-muted)' }} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function Spinner() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-8 h-8 rounded-full border-2 border-t-transparent"
        style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }} />
    </div>
  );
}
