import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit2, X, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { api } from '../lib/api';
import type { Goal } from '../types';
import { formatCurrency } from '../types';

const GOAL_EMOJIS = ['🎯', '📱', '💻', '✈️', '🏍️', '🎧', '🏠', '🚗', '⌚', '📷', '🎮', '💰'];

type GoalForm = {
  name: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  emoji: string;
};

export function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [addingFunds, setAddingFunds] = useState<Goal | null>(null);
  const [fundAmount, setFundAmount] = useState('');

  const { register, handleSubmit, reset, setValue, watch, formState: { isSubmitting } } = useForm<GoalForm>({
    defaultValues: { emoji: '🎯', current_amount: 0 },
  });

  const selectedEmoji = watch('emoji');

  const load = async () => {
    const data = await api.get<Goal[]>('/goals');
    setGoals(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: GoalForm) => {
    const payload = {
      ...data,
      deadline: data.deadline ? new Date(data.deadline).toISOString() : undefined,
    };
    if (editing) {
      await api.put(`/goals/${editing.id}`, payload);
    } else {
      await api.post('/goals/', payload);
    }
    await load();
    setShowForm(false);
    setEditing(null);
    reset({ emoji: '🎯', current_amount: 0 });
  };

  const deleteGoal = async (id: number) => {
    await api.delete(`/goals/${id}`);
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const addFunds = async () => {
    if (!addingFunds || !fundAmount) return;
    const newAmount = addingFunds.current_amount + parseFloat(fundAmount);
    await api.put(`/goals/${addingFunds.id}`, {
      current_amount: newAmount,
      is_completed: newAmount >= addingFunds.target_amount,
    });
    await load();
    setAddingFunds(null);
    setFundAmount('');
  };

  const startEdit = (goal: Goal) => {
    setEditing(goal);
    reset({
      name: goal.name,
      target_amount: goal.target_amount,
      current_amount: goal.current_amount,
      deadline: goal.deadline ? goal.deadline.split('T')[0] : '',
      emoji: goal.emoji || '🎯',
    });
    setShowForm(true);
  };

  const active = goals.filter(g => !g.is_completed);
  const completed = goals.filter(g => g.is_completed);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Goals</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            {active.length} active, {completed.length} completed
          </p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          onClick={() => { setShowForm(true); setEditing(null); reset({ emoji: '🎯', current_amount: 0 }); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          style={{ background: 'var(--color-accent)', color: 'white' }}>
          <Plus size={16} /> New Goal
        </motion.button>
      </div>

      {loading ? (
        <Spinner />
      ) : goals.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {active.length > 0 && (
            <div className="space-y-3">
              {active.map((g, i) => <GoalCard key={g.id} goal={g} index={i}
                onEdit={() => startEdit(g)} onDelete={() => deleteGoal(g.id)}
                onAddFunds={() => setAddingFunds(g)} />)}
            </div>
          )}
          {completed.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--color-text-muted)' }}>
                🏆 Completed
              </p>
              <div className="space-y-3">
                {completed.map((g, i) => <GoalCard key={g.id} goal={g} index={i}
                  onEdit={() => startEdit(g)} onDelete={() => deleteGoal(g.id)}
                  onAddFunds={() => setAddingFunds(g)} />)}
              </div>
            </div>
          )}
        </>
      )}

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <Modal onClose={() => { setShowForm(false); setEditing(null); }}>
            <h2 className="text-lg font-bold mb-5 font-display" style={{ color: 'var(--color-text)' }}>
              {editing ? 'Edit Goal' : 'New Goal'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--color-text-muted)' }}>Pick an emoji</label>
                <div className="flex flex-wrap gap-2">
                  {GOAL_EMOJIS.map(e => (
                    <button key={e} type="button" onClick={() => setValue('emoji', e)}
                      className="w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all"
                      style={{
                        background: selectedEmoji === e ? 'var(--color-accent)' : 'var(--color-surface-2)',
                        border: `1px solid ${selectedEmoji === e ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      }}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Goal Name</label>
                <input {...register('name', { required: true })} placeholder="e.g. New iPhone" className="form-input" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Target (₹)</label>
                  <input {...register('target_amount', { valueAsNumber: true, required: true })}
                    type="number" placeholder="50000" className="form-input" />
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Saved so far (₹)</label>
                  <input {...register('current_amount', { valueAsNumber: true })}
                    type="number" placeholder="0" className="form-input" />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Deadline (optional)</label>
                <input {...register('deadline')} type="date" className="form-input" />
              </div>

              <button type="submit" disabled={isSubmitting}
                className="w-full py-3 rounded-xl text-sm font-semibold"
                style={{ background: 'linear-gradient(135deg, #7c6cff, #6cffb3)', color: 'white', opacity: isSubmitting ? 0.7 : 1 }}>
                {isSubmitting ? 'Saving...' : editing ? 'Update Goal' : 'Create Goal'}
              </button>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      {/* Add funds modal */}
      <AnimatePresence>
        {addingFunds && (
          <Modal onClose={() => setAddingFunds(null)} size="sm">
            <div className="text-center">
              <div className="text-4xl mb-2">{addingFunds.emoji}</div>
              <p className="font-semibold mb-4" style={{ color: 'var(--color-text)' }}>{addingFunds.name}</p>
              <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>
                {formatCurrency(addingFunds.current_amount)} / {formatCurrency(addingFunds.target_amount)}
              </p>
              <input
                type="number"
                value={fundAmount}
                onChange={e => setFundAmount(e.target.value)}
                placeholder="Amount to add (₹)"
                className="form-input mb-4"
              />
              <button onClick={addFunds}
                className="w-full py-3 rounded-xl text-sm font-semibold"
                style={{ background: 'linear-gradient(135deg, #7c6cff, #6cffb3)', color: 'white' }}>
                Add Funds 💰
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function GoalCard({ goal, index, onEdit, onDelete, onAddFunds }: {
  goal: Goal; index: number;
  onEdit: () => void; onDelete: () => void; onAddFunds: () => void;
}) {
  const pct = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
  const remaining = goal.target_amount - goal.current_amount;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="p-5 rounded-2xl"
      style={{
        background: 'var(--color-surface)',
        border: `1px solid ${goal.is_completed ? '#6cffb330' : 'var(--color-border)'}`,
      }}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{goal.emoji || '🎯'}</div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{goal.name}</p>
              {goal.is_completed && <CheckCircle2 size={16} style={{ color: '#6cffb3' }} />}
            </div>
            {goal.deadline && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                Due: {new Date(goal.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={onEdit}
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--color-surface-2)' }}>
            <Edit2 size={12} style={{ color: 'var(--color-text-muted)' }} />
          </button>
          <button onClick={onDelete} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/10">
            <Trash2 size={12} style={{ color: '#ff6c8a' }} />
          </button>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--color-text-muted)' }}>
          <span>{formatCurrency(goal.current_amount)} saved</span>
          <span>{pct.toFixed(0)}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: goal.is_completed ? '#6cffb3' : 'linear-gradient(90deg, #7c6cff, #6cffb3)' }} />
        </div>
        <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
          <span>Target: {formatCurrency(goal.target_amount)}</span>
          {!goal.is_completed && <span>Need: {formatCurrency(remaining)}</span>}
        </div>
      </div>

      {!goal.is_completed && (
        <button onClick={onAddFunds}
          className="w-full py-2 rounded-xl text-xs font-semibold mt-1"
          style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
          + Add Funds
        </button>
      )}

      {goal.is_completed && (
        <div className="text-center py-2">
          <p className="text-sm" style={{ color: '#6cffb3' }}>🎉 Goal achieved!</p>
        </div>
      )}
    </motion.div>
  );
}

function Modal({ children, onClose, size = 'md' }: { children: React.ReactNode; onClose: () => void; size?: string }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }}
        className={`w-full rounded-2xl p-6 ${size === 'sm' ? 'max-w-sm' : 'max-w-md'}`}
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
    <div className="flex justify-center py-12">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-8 h-8 rounded-full border-2 border-t-transparent"
        style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }} />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16 rounded-2xl" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <div className="text-5xl mb-3">🎯</div>
      <p className="font-semibold" style={{ color: 'var(--color-text)' }}>No goals yet</p>
      <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>Set a savings goal to work towards</p>
    </div>
  );
}
