import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Plus, Trash2, Edit2, X, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { Expense } from '../types';
import { CATEGORIES, getCategoryEmoji, getCategoryLabel, formatCurrency, IMPULSE_CATEGORIES } from '../types';
import { PRE_PURCHASE_MESSAGES, getRandomMessage } from '../data/messages';

type FormData = {
  amount: number;
  category: string;
  description?: string;
  date: string;
  is_need: boolean;
  is_impulse: boolean;
};

export function ExpensesPage() {
  const { user } = useAuthStore();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [impulseDialog, setImpulseDialog] = useState<{ data: FormData; message: string } | null>(null);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear] = useState(new Date().getFullYear());

  const { register, handleSubmit, reset, watch, setValue, formState: { isSubmitting } } = useForm<FormData>({
    defaultValues: { date: new Date().toISOString().split('T')[0], is_need: false, is_impulse: false },
  });

  const selectedCategory = watch('category');

  const loadExpenses = async () => {
    const data = await api.get<Expense[]>(`/expenses?month=${filterMonth}&year=${filterYear}`);
    setExpenses(data);
    setLoading(false);
  };

  useEffect(() => { loadExpenses(); }, [filterMonth]);

  const onSubmit = async (data: FormData) => {
    const isImpulseCategory = IMPULSE_CATEGORIES.includes(data.category);
    if (isImpulseCategory && !editing) {
      const count = expenses.filter(e => e.category === data.category).length + 1;
      const msg = getRandomMessage(PRE_PURCHASE_MESSAGES, {
        name: user?.name || 'friend',
        category: getCategoryLabel(data.category),
        count,
        amount: data.amount,
      });
      setImpulseDialog({ data: { ...data, is_impulse: true }, message: msg });
      return;
    }
    await saveExpense(data);
  };

  const saveExpense = async (data: FormData) => {
    const payload = { ...data, date: new Date(data.date).toISOString() };
    if (editing) {
      await api.put(`/expenses/${editing.id}`, payload);
    } else {
      await api.post('/expenses/', payload);
    }
    await loadExpenses();
    setShowForm(false);
    setEditing(null);
    reset();
    setImpulseDialog(null);
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/expenses/${id}`);
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const startEdit = (expense: Expense) => {
    setEditing(expense);
    reset({
      amount: expense.amount,
      category: expense.category,
      description: expense.description || '',
      date: expense.date.split('T')[0],
      is_need: expense.is_need,
      is_impulse: expense.is_impulse,
    });
    setShowForm(true);
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Expenses</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Total: {formatCurrency(total)}</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          onClick={() => { setShowForm(true); setEditing(null); reset({ date: new Date().toISOString().split('T')[0], is_need: false, is_impulse: false }); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          style={{ background: 'var(--color-accent)', color: 'white' }}>
          <Plus size={16} /> Add
        </motion.button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {monthNames.map((name, idx) => (
          <button key={idx} onClick={() => setFilterMonth(idx + 1)}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: filterMonth === idx + 1 ? 'var(--color-accent)' : 'var(--color-surface)',
              color: filterMonth === idx + 1 ? 'white' : 'var(--color-text-muted)',
              border: '1px solid var(--color-border)',
            }}>
            {name}
          </button>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-12"><Spinner /></div>
        : expenses.length === 0 ? <EmptyState />
        : (
          <div className="space-y-2">
            {expenses.map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 p-4 rounded-xl"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: 'var(--color-surface-2)' }}>
                  {getCategoryEmoji(e.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                    {e.description || getCategoryLabel(e.category)}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                    {e.is_impulse && <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium" style={{ background: '#ffaa6c20', color: '#ffaa6c' }}>impulse</span>}
                    {e.is_need && <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium" style={{ background: '#6cffb320', color: '#6cffb3' }}>need</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold" style={{ color: '#ff6c8a' }}>-{formatCurrency(e.amount)}</p>
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(e)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-surface-2)' }}>
                      <Edit2 size={13} style={{ color: 'var(--color-text-muted)' }} />
                    </button>
                    <button onClick={() => handleDelete(e.id)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/20">
                      <Trash2 size={13} style={{ color: '#ff6c8a' }} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      <AnimatePresence>
        {showForm && (
          <Modal onClose={() => { setShowForm(false); setEditing(null); reset(); }}>
            <h2 className="text-lg font-bold mb-5 font-display" style={{ color: 'var(--color-text)' }}>
              {editing ? 'Edit Expense' : 'Add Expense'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Amount (₹)">
                <input {...register('amount', { valueAsNumber: true, required: true, min: 0.01 })}
                  type="number" step="0.01" placeholder="0" className="form-input" />
              </Field>
              <Field label="Category">
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORIES.map(c => (
                    <button key={c.value} type="button" onClick={() => setValue('category', c.value)}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl text-xs transition-all"
                      style={{
                        background: selectedCategory === c.value ? 'var(--color-accent)' : 'var(--color-surface-2)',
                        border: `1px solid ${selectedCategory === c.value ? 'var(--color-accent)' : 'var(--color-border)'}`,
                        color: selectedCategory === c.value ? 'white' : 'var(--color-text-muted)',
                      }}>
                      <span className="text-lg">{c.emoji}</span>
                      <span className="leading-tight text-center">{c.label}</span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Description (optional)">
                <input {...register('description')} placeholder="What was this for?" className="form-input" />
              </Field>
              <Field label="Date">
                <input {...register('date', { required: true })} type="date" className="form-input" />
              </Field>
              <label className="flex items-center gap-2 cursor-pointer">
                <input {...register('is_need')} type="checkbox" className="rounded" />
                <span className="text-sm" style={{ color: 'var(--color-text)' }}>This is a Need</span>
              </label>
              <motion.button type="submit" disabled={isSubmitting} whileTap={{ scale: 0.98 }}
                className="w-full py-3 rounded-xl text-sm font-semibold"
                style={{ background: 'var(--color-accent)', color: 'white', opacity: isSubmitting ? 0.7 : 1 }}>
                {isSubmitting ? 'Saving...' : editing ? 'Update Expense' : 'Add Expense'}
              </motion.button>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {impulseDialog && (
          <Modal onClose={() => setImpulseDialog(null)} size="sm">
            <div className="text-center">
              <div className="text-4xl mb-3">🤔</div>
              <div className="flex items-center justify-center gap-2 mb-3">
                <AlertTriangle size={14} style={{ color: '#ffaa6c' }} />
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#ffaa6c' }}>Impulse Alert</p>
              </div>
              <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--color-text)' }}>{impulseDialog.message}</p>
              <div className="space-y-2">
                <button onClick={() => saveExpense({ ...impulseDialog.data, is_impulse: true })}
                  className="w-full py-3 rounded-xl text-sm font-semibold" style={{ background: '#ff6c8a', color: 'white' }}>
                  Buy Anyway 😈
                </button>
                <button onClick={() => saveExpense({ ...impulseDialog.data, is_need: true, is_impulse: false })}
                  className="w-full py-3 rounded-xl text-sm font-semibold" style={{ background: 'var(--color-accent)', color: 'white' }}>
                  <div className="flex items-center justify-center gap-2"><ShieldCheck size={14} />I Actually Need It</div>
                </button>
                <button onClick={() => setImpulseDialog(null)}
                  className="w-full py-3 rounded-xl text-sm font-semibold" style={{ background: 'var(--color-surface-2)', color: '#6cffb3' }}>
                  <div className="flex items-center justify-center gap-2"><Zap size={14} />Save My Money! 💪</div>
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Modal({ children, onClose, size = 'md' }: { children: React.ReactNode; onClose: () => void; size?: string }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        className={`w-full rounded-2xl p-6 ${size === 'sm' ? 'max-w-sm' : 'max-w-lg'}`}
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        <div className="flex justify-end mb-2">
          <button onClick={onClose}><X size={18} style={{ color: 'var(--color-text-muted)' }} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text-muted)' }}>{label}</label>
      {children}
    </div>
  );
}

function Spinner() {
  return (
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className="w-6 h-6 rounded-full border-2 border-t-transparent"
      style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }} />
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4">💸</div>
      <p className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>No expenses yet</p>
      <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>Add your first expense to start tracking</p>
    </div>
  );
}
