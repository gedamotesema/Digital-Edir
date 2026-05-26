import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface Contribution {
  id: string;
  memberId: { id: string; firstName: string; lastName: string };
  amount: number;
  month: number;
  year: number;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  paymentDate?: string;
  paymentMethod?: string;
  createdAt: string;
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const Contributions: React.FC = () => {
  const navigate = useNavigate();
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, paid: 0, pending: 0, totalAmount: 0 });
  const [error, setError] = useState('');

  const fetchContributions = async () => {
    try {
      setLoading(true);
      const res = await client.get('/contributions', {
        params: { page, limit: 10 },
      });
      setContributions(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);

      // Calculate stats
      const paid = res.data.data?.filter((c: Contribution) => c.status === 'PAID').length || 0;
      const totalAmount = res.data.data?.reduce((sum: number, c: Contribution) => sum + c.amount, 0) || 0;
      setStats({
        total: res.data.pagination?.total || 0,
        paid,
        pending: (res.data.data?.length || 0) - paid,
        totalAmount,
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch contributions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContributions();
  }, [page]);

  const handleDelete = async (contributionId: string) => {
    if (!confirm('Are you sure you want to delete this contribution?')) return;
    try {
      await client.delete(`/contributions/${contributionId}`);
      fetchContributions();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete contribution');
    }
  };

  const filteredContributions = contributions.filter(
    (c) =>
      c.memberId?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
      c.memberId?.lastName?.toLowerCase().includes(search.toLowerCase()) ||
      months[c.month - 1]?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-success/10 text-success';
      case 'PENDING':
        return 'bg-warning/10 text-warning';
      default:
        return 'bg-error/10 text-error';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold text-text-main">Contributions</h1>
          <p className="text-text-muted">Track member payments and dues</p>
        </div>
        <Button onClick={() => navigate('/contributions/add')}>
          <Plus size={20} />
          Record Payment
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Wallet size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.total}</p>
            <p className="text-sm text-text-muted">Total Records</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10 text-success">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.paid}</p>
            <p className="text-sm text-text-muted">Paid</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning/10 text-warning">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.pending}</p>
            <p className="text-sm text-text-muted">Pending</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ArrowUpRight size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.totalAmount.toLocaleString()}</p>
            <p className="text-sm text-text-muted">Total ETB</p>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
          <input
            type="text"
            placeholder="Search contributions by member or month..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 w-full rounded-xl border border-surface-border bg-surface pl-12 pr-4 text-text-main placeholder:text-text-muted/50 focus:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/10"
          />
        </div>
      </Card>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-xl bg-error/10 p-4 text-sm text-error">
          {error}
        </div>
      )}

      {/* Contributions List */}
      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredContributions.length === 0 ? (
          <div className="py-16 text-center text-text-muted">
            <Wallet size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No contributions found</p>
            <p className="text-sm">Record your first payment to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border/60">
            {filteredContributions.map((contribution) => (
              <div
                key={contribution.id}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-surface-hover sm:p-6"
              >
                {/* Icon */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Calendar size={20} />
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-text-main">
                    {contribution.memberId?.firstName} {contribution.memberId?.lastName}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {months[contribution.month - 1]} {contribution.year}
                    </span>
                    {contribution.paymentMethod && (
                      <span className="rounded-full bg-surface-hover px-2 py-0.5 text-xs">
                        {contribution.paymentMethod}
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount */}
                <div className="text-right">
                  <p className="font-bold text-text-main">{contribution.amount.toLocaleString()} ETB</p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${getStatusColor(
                      contribution.status
                    )}`}
                  >
                    {contribution.status}
                  </span>
                </div>

                {/* Date */}
                <div className="hidden text-right text-sm text-text-muted sm:block">
                  {contribution.paymentDate
                    ? new Date(contribution.paymentDate).toLocaleDateString()
                    : '-'}
                </div>

                {/* Actions */}
                <button
                  onClick={() => handleDelete(contribution.id)}
                  className="rounded-lg p-2 text-text-muted transition-colors hover:bg-error/10 hover:text-error"
                >
                  <ArrowDownRight size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-surface-border/60 p-4">
            <p className="text-sm text-text-muted">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 rounded-lg border border-surface-border px-3 py-2 text-sm font-medium text-text-main transition-colors hover:bg-surface-hover disabled:opacity-50"
              >
                <ChevronLeft size={16} />
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 rounded-lg border border-surface-border px-3 py-2 text-sm font-medium text-text-main transition-colors hover:bg-surface-hover disabled:opacity-50"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default Contributions;
