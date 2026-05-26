import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Wallet,
  Briefcase,
  Plus,
  ArrowUpRight,
  History,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { Card, Button } from '../components/UI';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>({
    total: 0,
    paidCount: 0,
    totalCount: 0,
    activeCasesCount: 0,
    recentActivities: [],
  });
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));

    const fetchStats = async () => {
      try {
        const res = await client.get('/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      }
    };
    fetchStats();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  };

  const itemVariants = {
    hidden: { y: 12, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  const isAdmin = user?.role === 'ADMIN';
  const paidPct = stats.totalCount > 0 ? Math.round((stats.paidCount / stats.totalCount) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl">
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="mb-1 text-sm font-medium text-text-muted">{isAdmin ? 'Organization Admin' : 'Community Member'}</p>
          <h1 className="mb-2 font-headline text-3xl font-bold tracking-tight text-text-main sm:text-4xl">
            Hello, {user?.email?.split('@')[0] || 'User'}
          </h1>
          <p className="max-w-2xl text-base text-text-muted">
            {isAdmin 
              ? 'Real-time overview of your community funds, member contributions, and active funeral aid cases.'
              : 'Track your personal contributions and stay updated on active cases in your community.'}
          </p>
        </motion.section>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div variants={itemVariants} className="md:col-span-2">
            <Card className="relative flex h-full min-h-[200px] flex-col justify-between overflow-hidden">
              <div className="pointer-events-none absolute -right-6 -top-6 text-primary/[0.07]">
                <Wallet size={140} strokeWidth={1} />
              </div>
              <div className="relative flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <Wallet size={26} strokeWidth={2} />
                </div>
                <span className="rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                  {isAdmin ? 'Community fund' : 'My contributions'}
                </span>
              </div>
              <div className="relative mt-6">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-text-muted">
                  {isAdmin ? 'Total contributions' : 'Total contributed so far'}
                </span>
                <p className="font-headline text-4xl font-bold tracking-tight text-text-main sm:text-5xl">
                  {(stats.total || 0).toLocaleString()}{' '}
                  <span className="text-xl font-semibold text-text-muted">ETB</span>
                </p>
              </div>
            </Card>
          </motion.div>

          {isAdmin ? (
            <motion.div variants={itemVariants}>
              <Card className="flex h-full min-h-[200px] flex-col justify-between premium-gradient border-0 text-white shadow-lg shadow-primary/20">
                <TrendingUp size={30} className="opacity-90" strokeWidth={2} />
                <div>
                  <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-white/75">
                    Monthly collection
                  </span>
                  <p className="font-headline text-3xl font-bold">{paidPct}% paid</p>
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${paidPct}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className="h-full rounded-full bg-white"
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div variants={itemVariants}>
              <Card className="flex h-full min-h-[200px] flex-col justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <History size={26} strokeWidth={2} />
                </div>
                <div>
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Payment history
                  </span>
                  <p className="font-headline text-4xl font-bold tabular-nums text-text-main">
                    {stats.paidMonths || 0} <span className="text-xl text-text-muted">months</span>
                  </p>
                </div>
              </Card>
            </motion.div>
          )}

          <motion.div variants={itemVariants}>
            <Card className="flex h-full min-h-[200px] flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-error/10 text-error">
                  <AlertCircle size={26} strokeWidth={2} />
                </div>
                {stats.activeCasesCount > 0 ? (
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-error" aria-hidden />
                ) : null}
              </div>
              <div>
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Active funeral cases
                </span>
                <p className="font-headline text-4xl font-bold tabular-nums text-text-main">
                  {stats.activeCasesCount < 10 ? `0${stats.activeCasesCount}` : stats.activeCasesCount}
                </p>
              </div>
            </Card>
          </motion.div>
        </motion.div>

        <motion.section variants={itemVariants} initial="hidden" animate="visible" className="mb-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-headline text-lg font-bold text-text-main">Quick actions</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Button
              onClick={() => navigate('/members')}
              variant="outline"
              className="h-auto min-h-[3.5rem] justify-start px-4 py-3.5 text-left text-[15px]"
            >
              <Users size={20} className="shrink-0 text-primary" />
              Manage members
              <ArrowRight size={16} className="ml-auto opacity-50" />
            </Button>
            <Button
              onClick={() => navigate('/contributions/add')}
              variant="primary"
              className="h-auto min-h-[3.5rem] justify-start px-4 py-3.5 text-left text-[15px]"
            >
              <Wallet size={20} className="shrink-0 opacity-95" />
              Record payment
              <ArrowRight size={16} className="ml-auto opacity-50" />
            </Button>
            <Button
              onClick={() => navigate('/cases/add')}
              variant="outline"
              className="h-auto min-h-[3.5rem] justify-start border-error/25 px-4 py-3.5 text-left text-[15px] text-error hover:bg-error/[0.06]"
            >
              <Briefcase size={20} className="shrink-0" />
              New funeral case
              <ArrowRight size={16} className="ml-auto opacity-50" />
            </Button>
          </div>
        </motion.section>

        <motion.section variants={itemVariants} initial="hidden" animate="visible" className="mb-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-headline text-lg font-bold text-text-main">
              <History size={20} className="text-primary" aria-hidden />
              Recent activity
            </h2>
            <Button variant="ghost" onClick={() => navigate('/contributions')} className="px-3 py-2 text-sm font-semibold">
              View all
              <ArrowRight size={16} />
            </Button>
          </div>
          <Card className="overflow-hidden p-0">
            <div className="divide-y divide-surface-border/80">
              {stats.recentActivities?.length > 0 ? (
                stats.recentActivities.map((activity: any) => (
                  <div
                    key={activity._id || activity.id}
                    onClick={() => navigate('/contributions')}
                    className="group flex cursor-pointer items-center gap-4 px-4 py-4 transition-colors hover:bg-primary-soft/35 sm:px-5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform group-hover:scale-105">
                      <ArrowUpRight size={20} strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-text-main">
                        {activity.memberId?.firstName} {activity.memberId?.lastName}
                      </p>
                      <p className="text-sm text-text-muted">
                        Monthly fee · {activity.month}/{activity.year}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-success">+{activity.amount} ETB</p>
                      <p className="text-xs font-medium text-text-muted">Recorded</p>
                    </div>
                    <ChevronRight
                      size={18}
                      className="hidden shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-70 sm:block"
                    />
                  </div>
                ))
              ) : (
                <div className="px-5 py-12 text-center text-sm text-text-muted">
                  No contributions yet. <button onClick={() => navigate('/contributions/add')} className="text-primary hover:underline">Record your first payment</button> to get started.
                </div>
              )}
            </div>
          </Card>
        </motion.section>
    </div>
  );
};

export default Dashboard;
