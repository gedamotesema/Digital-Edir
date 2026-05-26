import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Shield,
  LogOut,
  Edit3,
  Wallet,
  Briefcase,
  Users,
  ChevronRight,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    contributions: 0,
    totalContributed: 0,
    cases: 0,
    memberSince: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);

        // Fetch additional stats
        if (parsed.role === 'ADMIN') {
          const dashboardRes = await client.get('/dashboard/stats');
          setStats({
            contributions: dashboardRes.data.paidCount || 0,
            totalContributed: dashboardRes.data.total || 0,
            cases: dashboardRes.data.activeCasesCount || 0,
            memberSince: new Date().toLocaleDateString(),
          });
        } else if (parsed.memberId) {
          const memberRes = await client.get(`/members/${parsed.memberId}`);
          setStats({
            contributions: 0,
            totalContributed: 0,
            cases: 0,
            memberSince: new Date(memberRes.data.registrationDate).toLocaleDateString(),
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-20 text-center text-text-muted">
        <User size={48} className="mx-auto mb-4" />
        <p>Please log in to view your profile</p>
      </div>
    );
  }

  const isAdmin = user.role === 'ADMIN';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-headline text-3xl font-bold text-text-main">Profile</h1>
        <p className="text-text-muted">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <Card className="mb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-2xl font-bold text-white">
            {user.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="font-headline text-xl font-bold text-text-main">
              {user.email?.split('@')[0]}
            </h2>
            <p className="text-text-muted">{user.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  isAdmin ? 'bg-primary/10 text-primary' : 'bg-surface-hover text-text-muted'
                }`}
              >
                <Shield size={12} />
                {isAdmin ? 'Administrator' : 'Member'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="text-center">
          <p className="text-2xl font-bold text-text-main">{stats.contributions}</p>
          <p className="text-xs text-text-muted">Contributions</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-text-main">{stats.totalContributed.toLocaleString()}</p>
          <p className="text-xs text-text-muted">Total ETB</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-text-main">{stats.cases}</p>
          <p className="text-xs text-text-muted">Cases</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-text-main">{stats.memberSince}</p>
          <p className="text-xs text-text-muted">Member Since</p>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-6">
        <h3 className="mb-4 font-semibold text-text-main">Quick Actions</h3>
        <div className="space-y-2">
          <button
            onClick={() => navigate('/members')}
            className="flex w-full items-center justify-between rounded-xl p-3 transition-colors hover:bg-surface-hover"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Users size={20} />
              </div>
              <span className="font-medium text-text-main">Manage Members</span>
            </div>
            <ChevronRight size={18} className="text-text-muted" />
          </button>

          <button
            onClick={() => navigate('/contributions')}
            className="flex w-full items-center justify-between rounded-xl p-3 transition-colors hover:bg-surface-hover"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success">
                <Wallet size={20} />
              </div>
              <span className="font-medium text-text-main">Record Payment</span>
            </div>
            <ChevronRight size={18} className="text-text-muted" />
          </button>

          <button
            onClick={() => navigate('/cases')}
            className="flex w-full items-center justify-between rounded-xl p-3 transition-colors hover:bg-surface-hover"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-error/10 text-error">
                <Briefcase size={20} />
              </div>
              <span className="font-medium text-text-main">Funeral Cases</span>
            </div>
            <ChevronRight size={18} className="text-text-muted" />
          </button>
        </div>
      </Card>

      {/* Account Settings */}
      <Card className="mb-6">
        <h3 className="mb-4 font-semibold text-text-main">Account Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-text-muted" />
              <span className="text-text-main">Email</span>
            </div>
            <span className="text-sm text-text-muted">{user.email}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Shield size={18} className="text-text-muted" />
              <span className="text-text-main">Role</span>
            </div>
            <span className="text-sm text-text-muted">{user.role}</span>
          </div>
        </div>
      </Card>

      {/* Logout */}
      <Button variant="outline" onClick={handleLogout} className="w-full border-error/30 text-error hover:bg-error/10">
        <LogOut size={18} />
        Sign Out
      </Button>
    </motion.div>
  );
};

export default Profile;
