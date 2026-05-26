import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  User,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Plus,
  Edit3,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface FuneralCase {
  id: string;
  deceasedType: 'MEMBER' | 'DEPENDENT';
  deceasedMemberId: string;
  deceasedMemberName?: string;
  deceasedDependentId?: string;
  beneficiaryId: string;
  beneficiaryName?: string;
  incidentDate: string;
  status: 'OPEN' | 'CLOSED' | 'PENDING';
  amountDisbursed: number;
  description?: string;
  deathCertificateUrl?: string;
  disbursements: Array<{ amount: number; description: string; paymentMethod: string; date: string }>;
  createdAt: string;
}

const CaseDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState<FuneralCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDisburseForm, setShowDisburseForm] = useState(false);
  const [disburseAmount, setDisburseAmount] = useState('');
  const [disburseDescription, setDisburseDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'mobile_money'>('cash');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCase();
  }, [id]);

  const fetchCase = async () => {
    try {
      setError('');
      const res = await client.get(`/cases/${id}`);
      setCaseData(res.data);
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.status === 404 ? 'Case not found' : 'Failed to fetch case';
      setError(msg);
      console.error('Failed to fetch case:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisburse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await client.patch(`/cases/${id}/disburse`, {
        amount: parseInt(disburseAmount),
        description: disburseDescription || 'Funeral aid disbursement',
        paymentMethod,
      });
      setShowDisburseForm(false);
      setDisburseAmount('');
      setDisburseDescription('');
      setPaymentMethod('cash');
      fetchCase();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to disburse');
    } finally {
      setSubmitting(false);
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center">
        <AlertCircle size={48} className="mx-auto mb-4 text-error" />
        <p className="text-error font-medium">{error}</p>
        <button
          onClick={() => navigate('/cases')}
          className="mt-4 text-sm text-primary hover:underline"
        >
          Back to Cases
        </button>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="py-20 text-center text-text-muted">
        <AlertCircle size={48} className="mx-auto mb-4" />
        <p>Case not found</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl"
    >
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/cases')}
          className="mb-4 flex items-center gap-2 text-sm font-medium text-text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft size={18} />
          Back to Cases
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold text-text-main">Case Details</h1>
            <p className="text-text-muted">
              {caseData.deceasedType === 'MEMBER' 
                ? caseData.deceasedMemberName || 'Deceased Member'
                : 'Deceased Dependent'}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold ${getStatusColor(
              caseData.status
            )}`}
          >
            {getStatusIcon(caseData.status)}
            {caseData.status}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-text-muted">Total Disbursed</p>
          <p className="text-2xl font-bold text-text-main">{caseData.amountDisbursed.toLocaleString()} ETB</p>
        </Card>
        <Card>
          <p className="text-sm text-text-muted">Disbursements</p>
          <p className="text-2xl font-bold text-text-main">{caseData.disbursements?.length || 0}</p>
        </Card>
        <Card className="hidden sm:block">
          <p className="text-sm text-text-muted">Created</p>
          <p className="text-lg font-semibold text-text-main">
            {new Date(caseData.createdAt).toLocaleDateString()}
          </p>
        </Card>
      </div>

      {/* Details */}
      <Card className="mb-6">
        <h2 className="mb-4 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
          <Briefcase size={20} className="text-primary" />
          Case Information
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Calendar size={18} className="text-text-muted" />
            <span className="text-sm text-text-muted">Incident Date:</span>
            <span className="font-medium text-text-main">
              {new Date(caseData.incidentDate).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <User size={18} className="text-text-muted" />
            <span className="text-sm text-text-muted">Beneficiary:</span>
            <span className="font-medium text-text-main">
              {caseData.beneficiaryName || 'Beneficiary'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Briefcase size={18} className="text-text-muted" />
            <span className="text-sm text-text-muted">Type:</span>
            <span className="font-medium text-text-main">
              {caseData.deceasedType === 'MEMBER' ? 'Member Died' : 'Dependent Died'}
            </span>
          </div>
          {caseData.description && (
            <div className="mt-4 rounded-lg bg-surface-hover p-4">
              <p className="text-sm text-text-muted">Description</p>
              <p className="mt-1 text-text-main">{caseData.description}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Disbursements */}
      <Card className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <DollarSign size={20} className="text-primary" />
            Disbursements
          </h2>
          {caseData.status === 'OPEN' && (
            <Button variant="outline" onClick={() => setShowDisburseForm(!showDisburseForm)} className="h-9 px-3 text-sm">
              <Plus size={16} />
              Add
            </Button>
          )}
        </div>

        {showDisburseForm && (
          <form onSubmit={handleDisburse} className="mb-6 rounded-xl bg-surface-hover p-4">
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Amount (ETB)
              </label>
              <input
                type="number"
                value={disburseAmount}
                onChange={(e) => setDisburseAmount(e.target.value)}
                required
                min="1"
                className="h-11 w-full rounded-lg border border-surface-border bg-surface px-3 text-sm text-text-main focus:border-primary/30 focus:outline-none"
              />
            </div>
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Description
              </label>
              <input
                type="text"
                value={disburseDescription}
                onChange={(e) => setDisburseDescription(e.target.value)}
                placeholder="Description of disbursement"
                className="h-11 w-full rounded-lg border border-surface-border bg-surface px-3 text-sm text-text-main focus:border-primary/30 focus:outline-none"
              />
            </div>
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="h-11 w-full rounded-lg border border-surface-border bg-surface px-3 text-sm text-text-main focus:border-primary/30 focus:outline-none"
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="mobile_money">Mobile Money</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setShowDisburseForm(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="flex-1">
                {submitting ? 'Processing...' : 'Disburse'}
              </Button>
            </div>
          </form>
        )}

        {caseData.disbursements?.length === 0 ? (
          <p className="text-center text-sm text-text-muted">No disbursements yet</p>
        ) : (
          <div className="divide-y divide-surface-border/60">
            {caseData.disbursements.map((d, index) => (
              <div key={index} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-text-main">{d.amount.toLocaleString()} ETB</p>
                  <p className="text-sm text-text-muted">{d.description || 'No description'}</p>
                  <span className="inline-block mt-1 rounded-full bg-surface-hover px-2 py-0.5 text-xs text-text-muted">
                    {d.paymentMethod?.replace('_', ' ') || 'cash'}
                  </span>
                </div>
                <span className="text-sm text-text-muted">
                  {new Date(d.date).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="outline" onClick={() => navigate('/cases')} fullWidth>
          Back to Cases
        </Button>
        <Button onClick={() => navigate('/attendance')} fullWidth>
          <Edit3 size={18} />
          Mark Attendance
        </Button>
      </div>
    </motion.div>
  );
};

export default CaseDetails;
