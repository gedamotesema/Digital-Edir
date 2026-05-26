import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Wallet,
  Briefcase,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface ReportStats {
  totalContributions: number;
  totalDisbursements: number;
  totalMembers: number;
  activeCases: number;
  monthlyData: Array<{ month: string; contributions: number; disbursements: number }>;
  recentContributions: Array<any>;
}

const Reports: React.FC = () => {
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('year'); // year, month, all

  useEffect(() => {
    fetchReports();
  }, [period]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await client.get('/reports/summary');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getNetPosition = () => {
    if (!stats) return 0;
    return stats.totalContributions - stats.totalDisbursements;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold text-text-main">Financial Reports</h1>
          <p className="text-text-muted">Overview of your Edir's financial health</p>
        </div>
        <Button variant="outline">
          <Download size={18} />
          Export Report
        </Button>
      </div>

      {/* Period Selector */}
      <Card className="mb-6">
        <div className="flex gap-2">
          {['month', 'year', 'all'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                period === p
                  ? 'bg-primary text-white'
                  : 'bg-surface-hover text-text-muted hover:text-text-main'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </Card>

      {/* Key Metrics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <div className="absolute -right-4 -top-4 text-primary/5">
            <Wallet size={100} />
          </div>
          <p className="text-sm text-text-muted">Total Contributions</p>
          <p className="mt-1 text-2xl font-bold text-text-main">
            {stats ? formatCurrency(stats.totalContributions) : '-'}
          </p>
          <div className="mt-2 flex items-center gap-1 text-xs text-success">
            <TrendingUp size={14} />
            <span>Income</span>
          </div>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute -right-4 -top-4 text-error/5">
            <Briefcase size={100} />
          </div>
          <p className="text-sm text-text-muted">Total Disbursements</p>
          <p className="mt-1 text-2xl font-bold text-text-main">
            {stats ? formatCurrency(stats.totalDisbursements) : '-'}
          </p>
          <div className="mt-2 flex items-center gap-1 text-xs text-error">
            <TrendingDown size={14} />
            <span>Expenses</span>
          </div>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute -right-4 -top-4 text-primary/5">
            <Users size={100} />
          </div>
          <p className="text-sm text-text-muted">Total Members</p>
          <p className="mt-1 text-2xl font-bold text-text-main">
            {stats?.totalMembers || '-'}
          </p>
          <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
            <Users size={14} />
            <span>Active community</span>
          </div>
        </Card>

        <Card className={`relative overflow-hidden ${getNetPosition() >= 0 ? 'border-success/20' : 'border-error/20'}`}>
          <div className="absolute -right-4 -top-4 text-primary/5">
            <BarChart3 size={100} />
          </div>
          <p className="text-sm text-text-muted">Net Position</p>
          <p className={`mt-1 text-2xl font-bold ${getNetPosition() >= 0 ? 'text-success' : 'text-error'}`}>
            {stats ? formatCurrency(getNetPosition()) : '-'}
          </p>
          <div className={`mt-2 flex items-center gap-1 text-xs ${getNetPosition() >= 0 ? 'text-success' : 'text-error'}`}>
            {getNetPosition() >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            <span>{getNetPosition() >= 0 ? 'Surplus' : 'Deficit'}</span>
          </div>
        </Card>
      </div>

      {/* Charts & Details */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Trends */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <TrendingUp size={20} className="text-primary" />
            Monthly Trends
          </h2>
          {stats?.monthlyData && stats.monthlyData.length > 0 ? (
            <div className="space-y-3">
              {stats.monthlyData.slice(-6).map((data, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-muted">{data.month}</span>
                    <div className="flex gap-4">
                      <span className="text-success">+{data.contributions}</span>
                      <span className="text-error">-{data.disbursements}</span>
                    </div>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-hover">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.min(
                          ((data.contributions - data.disbursements) / Math.max(data.contributions, 1)) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-text-muted">No monthly data available</p>
          )}
        </Card>

        {/* Recent Activity */}
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <Calendar size={20} className="text-primary" />
            Recent Contributions
          </h2>
          {stats?.recentContributions && stats.recentContributions.length > 0 ? (
            <div className="divide-y divide-surface-border/60">
              {stats.recentContributions.slice(0, 5).map((c: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-text-main">
                      {c.memberId?.firstName} {c.memberId?.lastName}
                    </p>
                    <p className="text-xs text-text-muted">
                      {c.month}/{c.year} • {new Date(c.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-semibold text-success">+{c.amount} ETB</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-text-muted">No recent activity</p>
          )}
        </Card>
      </div>

      {/* Summary Footer */}
      <Card className="mt-6">
        <div className="grid gap-4 text-center sm:grid-cols-3">
          <div>
            <p className="text-2xl font-bold text-text-main">{stats?.activeCases || 0}</p>
            <p className="text-sm text-text-muted">Active Funeral Cases</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">
              {stats ? Math.round((stats.totalDisbursements / Math.max(stats.totalContributions, 1)) * 100) : 0}%
            </p>
            <p className="text-sm text-text-muted">Disbursement Ratio</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">
              {stats ? formatCurrency(stats.totalContributions / Math.max(stats.totalMembers, 1)) : '-'}
            </p>
            <p className="text-sm text-text-muted">Avg per Member</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default Reports;
