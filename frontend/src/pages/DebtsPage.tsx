import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { Debt } from '../types';
import { formatCurrency } from '../types';

type DebtForm = {
  person_name: string;
  amount: number;
  is_owed_to_me: boolean;
  due_date?: string;
  notes?: string;
};

export function DebtsPage() {
  const { user } = useAuthStore();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<DebtForm>({
    defaultValues: { is_owed_to_me: true },
  });

  const load = async () => {
    const data = await api.get<Debt[]>('/debts');
    setDebts(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data: DebtForm) => {
    await api.post('/debts/', {
      ...data,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : undefined,
    });
    await load();
    setShowForm(false);
    reset();
  };

  const settle = async (id: number) => {
    await api.put(`/debts/${id}`, { is_settled: true });
    setDebts(prev => prev.map(d => d.id === id ? { ...d, is_settled: true } : d));
  };

  const deleteDebt = async (id: number) => {
    await api.delete(`/debts/${id}`);
    setDebts(prev => prev.filter(d => d.id !== id));
  };

  const active = debts.filter(d => !d.is_settled);
  const settled = debts.filter(d => d.is_settled);
  const owedToMe = active.filter(d => d.is_owed_to_me).reduce((s, d) => s + d.amount, 0);
  const iOwe = active.filter(d => !d.is_owed_to_me).reduce((s, d) => s + d.amount, 0);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Debts</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Track borrowed & lent money</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          style={{ background: 'var(--color-accent)', color: 'white' }}>
          <Plus size={16} /> Add
        </motion.button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl" style={{ background: '#6cffb310', border: '1px solid #6cffb330' }}>
          <p className="text-xs mb-1" style={{ color: '#6cffb3' }}>People Owe You</p>
          <p className="text-xl font-bold font-display" style={{ color: '#6cffb3' }}>{formatCurrency(owedToMe)}</p>
        </div>
        <div className="p-4 rounded-xl" style={{ background: '#ff6c8a10', border: '1px solid #ff6c8a30' }}>
          <p className="text-xs mb-1" style={{ color: '#ff6c8a' }}>You Owe</p>
          <p className="text-xl font-bold font-display" style={{ color: '#ff6c8a' }}>{formatCurrency(iOwe)}</p>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <>
          {active.length === 0 && settled.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              {active.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                    Active
                  </p>
                  {active.map((d, i) => (
                    <DebtCard key={d.id} debt={d} index={i} userName={user?.name || ''}
                      onSettle={() => settle(d.id)} onDelete={() => deleteDebt(d.id)} />
                  ))}
                </div>
              )}
              {settled.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                    Settled
                  </p>
                  {settled.map((d, i) => (
                    <DebtCard key={d.id} debt={d} index={i} userName={user?.name || ''}
                      onSettle={() => {}} onDelete={() => deleteDebt(d.id)} />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }}
              className="w-full max-w-md rounded-2xl p-6"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-bold font-display" style={{ color: 'var(--color-text)' }}>Add Debt</h2>
                <button onClick={() => setShowForm(false)}><X size={18} style={{ color: 'var(--color-text-muted)' }} /></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Person Name</label>
                  <input {...register('person_name', { required: true })} placeholder="Rahul" className="form-input" />
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Amount (₹)</label>
                  <input {...register('amount', { valueAsNumber: true, required: true })}
                    type="number" placeholder="500" className="form-input" />
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: 'var(--color-text-muted)' }}>Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: true, label: 'They owe me', color: '#6cffb3' },
                      { value: false, label: 'I owe them', color: '#ff6c8a' },
                    ].map(opt => (
                      <label key={String(opt.value)}
                        className="flex items-center justify-center gap-2 p-3 rounded-xl cursor-pointer text-sm"
                        style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                        <input {...register('is_owed_to_me')} type="radio"
                          value={String(opt.value)} className="sr-only" />
                        <span style={{ color: opt.color }}>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Due Date (optional)</label>
                  <input {...register('due_date')} type="date" className="form-input" />
                </div>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Notes (optional)</label>
                  <input {...register('notes')} placeholder="What for?" className="form-input" />
                </div>
                <button type="submit" disabled={isSubmitting}
                  className="w-full py-3 rounded-xl text-sm font-semibold"
                  style={{ background: 'var(--color-accent)', color: 'white' }}>
                  {isSubmitting ? 'Adding...' : 'Add Debt'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DebtCard({ debt, index, userName, onSettle, onDelete }: {
  debt: Debt; index: number; userName: string;
  onSettle: () => void; onDelete: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="p-4 rounded-xl"
      style={{
        background: 'var(--color-surface)',
        border: `1px solid ${debt.is_settled ? 'var(--color-border)' : debt.is_owed_to_me ? '#6cffb330' : '#ff6c8a30'}`,
        opacity: debt.is_settled ? 0.6 : 1,
      }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{
              background: debt.is_owed_to_me ? '#6cffb320' : '#ff6c8a20',
              color: debt.is_owed_to_me ? '#6cffb3' : '#ff6c8a',
            }}>
            {debt.person_name[0].toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{debt.person_name}</p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {debt.is_owed_to_me
                ? `${debt.person_name} owes ${userName}`
                : `${userName} owes ${debt.person_name}`}
            </p>
            {debt.notes && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{debt.notes}</p>
            )}
            {debt.due_date && (
              <p className="text-xs mt-0.5" style={{ color: '#ffaa6c' }}>
                Due: {new Date(debt.due_date).toLocaleDateString('en-IN')}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold" style={{ color: debt.is_owed_to_me ? '#6cffb3' : '#ff6c8a' }}>
            {debt.is_owed_to_me ? '+' : '-'}{formatCurrency(debt.amount)}
          </p>
          {!debt.is_settled && (
            <button onClick={onSettle}
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: '#6cffb320' }}>
              <CheckCircle2 size={14} style={{ color: '#6cffb3' }} />
            </button>
          )}
          <button onClick={onDelete}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/10">
            <Trash2 size={12} style={{ color: '#ff6c8a' }} />
          </button>
        </div>
      </div>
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
      <div className="text-5xl mb-3">🤝</div>
      <p className="font-semibold" style={{ color: 'var(--color-text)' }}>No debts tracked</p>
      <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>Track money lent and borrowed</p>
    </div>
  );
}
