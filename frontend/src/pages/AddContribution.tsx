import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Wallet,
  User,
  Calendar,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import client from '../api/client';

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

const AddContribution: React.FC = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    memberId: '',
    amount: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    paymentMethod: 'cash',
    notes: '',
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await client.get('/members', { params: { limit: 100 } });
      setMembers(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch members');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'amount' || name === 'month' || name === 'year' ? (value === '' ? '' : parseInt(value)) : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await client.post('/contributions', {
        memberId: formData.memberId,
        amount: parseInt(formData.amount as string),
        month: formData.month,
        year: formData.year,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
      });
      navigate('/contributions');
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-xl"
    >
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/contributions')}
          className="mb-4 flex items-center gap-2 text-sm font-medium text-text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft size={18} />
          Back to Contributions
        </button>
        <h1 className="font-headline text-3xl font-bold text-text-main">Record Payment</h1>
        <p className="text-text-muted">Add a new contribution payment</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-error/10 p-4 text-error">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <Wallet size={20} className="text-primary" />
            Payment Details
          </h2>

          <div className="space-y-4">
            {/* Member Select */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Member *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <select
                  name="memberId"
                  value={formData.memberId}
                  onChange={handleChange}
                  required
                  className="h-[52px] w-full appearance-none rounded-xl border border-surface-border bg-surface/90 pl-11 pr-10 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="">Select a member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.firstName} {member.lastName}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-muted">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Amount (ETB) *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                  min="1"
                  placeholder="Enter amount"
                  className="h-[52px] w-full rounded-xl border border-surface-border bg-surface/90 pl-11 pr-4 text-[15px] text-text-main placeholder:text-text-muted/50 focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>

            {/* Month & Year */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                  Month *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                  <select
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                    required
                    className="h-[52px] w-full appearance-none rounded-xl border border-surface-border bg-surface/90 pl-11 pr-10 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                  >
                    {months.map((month, index) => (
                      <option key={index + 1} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-muted">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                  Year *
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                  min="2000"
                  max="2100"
                  className="h-[52px] w-full rounded-xl border border-surface-border bg-surface/90 px-4 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Payment Method
              </label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                className="h-[52px] w-full rounded-xl border border-surface-border bg-surface/90 px-4 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="mobile_money">Mobile Money</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Optional notes about this payment"
                className="w-full rounded-xl border border-surface-border bg-surface/90 p-4 text-[15px] text-text-main placeholder:text-text-muted/50 focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>
        </Card>

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/contributions')} fullWidth>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting} fullWidth>
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <CheckCircle size={18} />
                Record Payment
              </>
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};

export default AddContribution;
