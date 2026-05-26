import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  AlertCircle,
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import client from '../api/client';

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  registrationDate: string;
}

const Members: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await client.get('/members', {
        params: { page, limit: 10 },
      });
      setMembers(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [page]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this member?')) return;
    try {
      await client.delete(`/members/${id}`);
      fetchMembers();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete member');
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.firstName.toLowerCase().includes(search.toLowerCase()) ||
      m.lastName.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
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
          <h1 className="font-headline text-3xl font-bold text-text-main">Members</h1>
          <p className="text-text-muted">Manage your community members</p>
        </div>
        <Button onClick={() => navigate('/members/add')}>
          <Plus size={20} />
          Add Member
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Users size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">{total}</p>
            <p className="text-sm text-text-muted">Total Members</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10 text-success">
            <Users size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">
              {members.filter((m) => m.status === 'ACTIVE').length}
            </p>
            <p className="text-sm text-text-muted">Active Members</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning/10 text-warning">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold text-text-main">
              {members.filter((m) => m.status !== 'ACTIVE').length}
            </p>
            <p className="text-sm text-text-muted">Inactive Members</p>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
          <input
            type="text"
            placeholder="Search members by name or email..."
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

      {/* Members List */}
      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="py-16 text-center text-text-muted">
            <Users size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No members found</p>
            <p className="text-sm">{search ? 'Try a different search term' : 'Add your first member to get started'}</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border/60">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-4 p-4 transition-colors hover:bg-surface-hover sm:p-6"
              >
                {/* Avatar */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg font-semibold text-primary">
                  {member.firstName[0]}{member.lastName[0]}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-text-main">
                    {member.firstName} {member.lastName}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted">
                    <span className="flex items-center gap-1">
                      <Mail size={14} />
                      {member.email}
                    </span>
                    {member.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={14} />
                        {member.phone}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status */}
                <span
                  className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold sm:inline-block ${
                    member.status === 'ACTIVE'
                      ? 'bg-success/10 text-success'
                      : 'bg-text-muted/10 text-text-muted'
                  }`}
                >
                  {member.status}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/members/edit/${member.id}`)}
                    className="rounded-lg p-2 text-text-muted transition-colors hover:bg-primary-soft hover:text-primary"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(member.id)}
                    className="rounded-lg p-2 text-text-muted transition-colors hover:bg-error/10 hover:text-error"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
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

export default Members;
