import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface FuneralCase {
  id: string;
  deceasedType: 'MEMBER' | 'DEPENDENT';
  deceasedMemberId: string;
  deceasedMemberName?: string;
  deceasedDependentName?: string;
  beneficiaryName?: string;
  incidentDate: string;
  status: 'OPEN' | 'CLOSED' | 'PENDING';
  amountDisbursed: number;
  description?: string;
  disbursements: Array<{ amount: number; description: string; date: string }>;
  createdAt: string;
}

const FuneralCases: React.FC = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState<FuneralCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, open: 0, closed: 0, totalDisbursed: 0 });
  const [error, setError] = useState('');

  const fetchCases = async () => {
    try {
      setLoading(true);
      const res = await client.get('/cases', {
        params: { page, limit: 10 },
      });
      setCases(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);

      // Calculate stats
      const open = res.data.data?.filter((c: FuneralCase) => c.status === 'OPEN').length || 0;
      const totalDisbursed = res.data.data?.reduce((sum: number, c: FuneralCase) => sum + c.amountDisbursed, 0) || 0;
      setStats({
        total: res.data.pagination?.total || 0,
        open,
        closed: (res.data.data?.length || 0) - open,
        totalDisbursed,
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [page]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-error/10 text-error';
      case 'CLOSED':
        return 'bg-success/10 text-success';
      default:
        return 'bg-warning/10 text-warning';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <AlertCircle size={16} />;
      case 'CLOSED':
        return <CheckCircle size={16} />;
      default:
        return <Clock size={16} />;
    }
  };

  const getDeceasedName = (c: FuneralCase) => {
    if (c.deceasedType === 'MEMBER') {
      return c.deceasedMemberName || 'Deceased Member';
    } else {
      return c.deceasedDependentName || 'Deceased Dependent';
    }
  };

  const filteredCases = cases.filter(
    (c) =>
      getDeceasedName(c).toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold text-text-main">Funeral Cases</h1>
          <p className="text-text-muted">Manage funeral aid cases and disbursements</p>
        </div>
        <Button onClick={() => navigate('/cases/add')}>
          <Plus size={20} />
          New Case
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Briefcase size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.total}</p>
            <p className="text-sm text-text-muted">Total Cases</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-error/10 text-error">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.open}</p>
            <p className="text-sm text-text-muted">Open Cases</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10 text-success">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.closed}</p>
            <p className="text-sm text-text-muted">Closed Cases</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <span className="text-lg font-bold">ETB</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{stats.totalDisbursed.toLocaleString()}</p>
            <p className="text-sm text-text-muted">Total Disbursed</p>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
          <input
            type="text"
            placeholder="Search cases by member name or description..."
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

      {/* Cases List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredCases.length === 0 ? (
          <Card className="py-16 text-center text-text-muted">
            <Briefcase size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No cases found</p>
            <p className="text-sm">Create your first funeral case to get started</p>
          </Card>
        ) : (
          filteredCases.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.005 }}
              className="cursor-pointer"
              onClick={() => navigate(`/cases/${c.id}`)}
            >
              <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* Icon */}
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-error/10 text-error">
                  <Briefcase size={28} />
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-text-main">
                    {getDeceasedName(c)}
                  </p>
                  <p className="text-xs text-text-muted">
                    Beneficiary: {c.beneficiaryName || 'Beneficiary'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted">
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary">
                      {c.deceasedType === 'MEMBER' ? 'Member' : 'Dependent'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(c.incidentDate).toLocaleDateString()}
                    </span>
                    {c.disbursements?.length > 0 && (
                      <span className="rounded-full bg-surface-hover px-2 py-0.5 text-xs">
                        {c.disbursements.length} disbursement{c.disbursements.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  {c.description && (
                    <p className="mt-1 line-clamp-1 text-sm text-text-muted">{c.description}</p>
                  )}
                </div>

                {/* Amount */}
                <div className="text-right sm:text-center">
                  <p className="font-bold text-text-main">{c.amountDisbursed.toLocaleString()} ETB</p>
                  <p className="text-xs text-text-muted">disbursed</p>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between gap-4 sm:block">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                      c.status
                    )}`}
                  >
                    {getStatusIcon(c.status)}
                    {c.status}
                  </span>
                  <ArrowRight size={20} className="text-text-muted" />
                </div>
              </Card>
            </motion.div>
          ))
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <Card className="flex items-center justify-between">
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
          </Card>
        )}
      </div>
    </motion.div>
  );
};

export default FuneralCases;
