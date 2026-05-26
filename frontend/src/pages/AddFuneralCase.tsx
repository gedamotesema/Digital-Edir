import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  User,
  Calendar,
  AlertCircle,
  FileText,
  Upload,
  Users,
  Heart,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface Dependent {
  name: string;
  relationship: string;
  dob?: string;
}

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  dependents: Dependent[];
}

const AddFuneralCase: React.FC = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Form state
  const [deceasedType, setDeceasedType] = useState<'MEMBER' | 'DEPENDENT'>('MEMBER');
  const [deceasedMemberId, setDeceasedMemberId] = useState('');
  const [deceasedDependentIndex, setDeceasedDependentIndex] = useState<number | ''>('');
  const [beneficiaryId, setBeneficiaryId] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [deathCertificateFile, setDeathCertificateFile] = useState<File | null>(null);

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setLoadingMembers(true);
      const res = await client.get('/members', { params: { limit: 100 } });
      setMembers(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch members');
    } finally {
      setLoadingMembers(false);
    }
  };

  const getSelectedMember = () => members.find(m => m.id === deceasedMemberId);
  const getSelectedDependent = () => {
    const member = getSelectedMember();
    if (!member || deceasedDependentIndex === '') return null;
    return member.dependents?.[deceasedDependentIndex];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      // Validate required fields
      if (!deceasedMemberId) {
        throw new Error('Please select the deceased member');
      }
      if (deceasedType === 'DEPENDENT' && deceasedDependentIndex === '') {
        throw new Error('Please select the deceased dependent');
      }
      if (!beneficiaryId) {
        throw new Error('Please select the beneficiary');
      }
      if (!incidentDate) {
        throw new Error('Please select the incident date');
      }

      // Handle file upload if present
      let deathCertificateUrl = null;
      if (deathCertificateFile) {
        // For now, skip actual upload - would need file upload endpoint
        // Just include a placeholder or handle separately
        deathCertificateUrl = null;
      }

      const selectedMember = getSelectedMember();
      const selectedDependent = getSelectedDependent();

      await client.post('/cases', {
        deceasedType,
        deceasedMemberId,
        deceasedDependentId: deceasedType === 'DEPENDENT' && selectedDependent 
          ? `${deceasedMemberId}_dep_${deceasedDependentIndex}` 
          : undefined,
        beneficiaryId,
        incidentDate: new Date(incidentDate).toISOString(),
        description: description || `Funeral case for ${
          deceasedType === 'MEMBER' 
            ? `${selectedMember?.firstName} ${selectedMember?.lastName}`
            : `${selectedDependent?.name} (dependent of ${selectedMember?.firstName} ${selectedMember?.lastName})`
        }`,
        deathCertificateUrl,
      });
      navigate('/cases');
    } catch (err: any) {
      const errorData = err.response?.data;
      let errorMsg = 'Failed to create case';
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        errorMsg = errorData.errors.map((e: any) => e.message).join(', ');
      } else if (errorData?.error || errorData?.message) {
        errorMsg = errorData.error || errorData.message;
      } else if (err.message) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedMember = getSelectedMember();
  const selectedDependent = getSelectedDependent();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl"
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
        <h1 className="font-headline text-3xl font-bold text-text-main">New Funeral Case</h1>
        <p className="text-text-muted">Record a funeral aid case for a member or dependent</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-error/10 p-4 text-error">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Deceased Type Selection */}
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <Heart size={20} className="text-error" />
            Who Passed Away? *
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                setDeceasedType('MEMBER');
                setDeceasedDependentIndex('');
              }}
              className={`rounded-xl border-2 p-4 text-left transition-all ${
                deceasedType === 'MEMBER'
                  ? 'border-primary bg-primary-soft'
                  : 'border-surface-border hover:border-primary/30'
              }`}
            >
              <Users size={24} className={`mb-2 ${deceasedType === 'MEMBER' ? 'text-primary' : 'text-text-muted'}`} />
              <p className="font-semibold text-text-main">Member</p>
              <p className="text-xs text-text-muted">A registered member died</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeceasedType('DEPENDENT');
                setBeneficiaryId(deceasedMemberId);
              }}
              className={`rounded-xl border-2 p-4 text-left transition-all ${
                deceasedType === 'DEPENDENT'
                  ? 'border-primary bg-primary-soft'
                  : 'border-surface-border hover:border-primary/30'
              }`}
            >
              <User size={24} className={`mb-2 ${deceasedType === 'DEPENDENT' ? 'text-primary' : 'text-text-muted'}`} />
              <p className="font-semibold text-text-main">Dependent</p>
              <p className="text-xs text-text-muted">A member's dependent died</p>
            </button>
          </div>
        </Card>

        {/* Deceased Information */}
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <User size={20} className="text-primary" />
            Deceased Information *
          </h2>

          <div className="space-y-4">
            {/* Member Select */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                {deceasedType === 'MEMBER' ? 'Deceased Member' : 'Member (Owner of Dependent)'} *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <select
                  value={deceasedMemberId}
                  onChange={(e) => {
                    setDeceasedMemberId(e.target.value);
                    setDeceasedDependentIndex('');
                    if (deceasedType === 'DEPENDENT') {
                      setBeneficiaryId(e.target.value);
                    }
                  }}
                  required
                  disabled={loadingMembers}
                  className="h-[52px] w-full appearance-none rounded-xl border border-surface-border bg-surface/90 pl-11 pr-10 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="">{loadingMembers ? 'Loading...' : 'Select a member'}</option>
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

            {/* Dependent Select (if type is DEPENDENT) */}
            {deceasedType === 'DEPENDENT' && selectedMember && (
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                  Deceased Dependent *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                  <select
                    value={deceasedDependentIndex}
                    onChange={(e) => setDeceasedDependentIndex(e.target.value === '' ? '' : parseInt(e.target.value))}
                    required
                    className="h-[52px] w-full appearance-none rounded-xl border border-surface-border bg-surface/90 pl-11 pr-10 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                  >
                    <option value="">Select dependent</option>
                    {selectedMember.dependents?.map((dep, index) => (
                      <option key={index} value={index}>
                        {dep.name} ({dep.relationship})
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-muted">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                {(!selectedMember.dependents || selectedMember.dependents.length === 0) && (
                  <p className="mt-2 text-xs text-error">
                    This member has no registered dependents. Please add dependents from the member profile first.
                  </p>
                )}
              </div>
            )}

            {/* Preview of selected */}
            {deceasedType === 'MEMBER' && selectedMember && (
              <div className="rounded-lg bg-surface-hover p-3">
                <p className="text-sm font-medium text-text-main">
                  {selectedMember.firstName} {selectedMember.lastName}
                </p>
                <p className="text-xs text-text-muted">This member will be marked as deceased</p>
              </div>
            )}

            {deceasedType === 'DEPENDENT' && selectedDependent && (
              <div className="rounded-lg bg-surface-hover p-3">
                <p className="text-sm font-medium text-text-main">{selectedDependent.name}</p>
                <p className="text-xs text-text-muted">
                  {selectedDependent.relationship} of {selectedMember?.firstName} {selectedMember?.lastName}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Beneficiary Selection */}
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <Briefcase size={20} className="text-primary" />
            Beneficiary (Aid Receiver) *
          </h2>

          {deceasedType === 'DEPENDENT' && selectedMember ? (
            <div className="rounded-lg bg-primary-soft/30 p-4">
              <p className="font-medium text-text-main">
                {selectedMember.firstName} {selectedMember.lastName}
              </p>
              <p className="text-sm text-text-muted">The member will receive aid (owner of deceased dependent)</p>
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Select Beneficiary *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <select
                  value={beneficiaryId}
                  onChange={(e) => setBeneficiaryId(e.target.value)}
                  required
                  disabled={loadingMembers || deceasedType === 'DEPENDENT'}
                  className="h-[52px] w-full appearance-none rounded-xl border border-surface-border bg-surface/90 pl-11 pr-10 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
                >
                  <option value="">{loadingMembers ? 'Loading...' : 'Select beneficiary member'}</option>
                  {members
                    .filter(m => m.id !== deceasedMemberId)
                    .map((member) => (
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
              <p className="mt-2 text-xs text-text-muted">
                Select who will receive the funeral aid (cannot be the deceased)
              </p>
            </div>
          )}
        </Card>

        {/* Incident Date */}
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <Calendar size={20} className="text-primary" />
            Incident Date *
          </h2>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Date of Death / Incident *
            </label>
            <input
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              required
              className="h-[52px] w-full rounded-xl border border-surface-border bg-surface/90 px-4 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </Card>

        {/* Death Certificate */}
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <Upload size={20} className="text-primary" />
            Death Certificate (Optional)
          </h2>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Upload Death Certificate
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setDeathCertificateFile(e.target.files?.[0] || null)}
                className="hidden"
                id="death-certificate"
              />
              <label
                htmlFor="death-certificate"
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-surface-border bg-surface/90 p-4 transition-colors hover:bg-surface-hover"
              >
                <Upload size={20} className="text-text-muted" />
                <span className="text-[15px] text-text-main">
                  {deathCertificateFile ? deathCertificateFile.name : 'Click to upload certificate'}
                </span>
              </label>
            </div>
            <p className="mt-2 text-xs text-text-muted">
              Supported formats: PDF, JPG, PNG (max 5MB)
            </p>
          </div>
        </Card>

        {/* Description */}
        <Card className="mb-6">
          <h2 className="mb-6 flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
            <FileText size={20} className="text-primary" />
            Additional Details
          </h2>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Description / Notes
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Additional details about the case..."
              className="w-full rounded-xl border border-surface-border bg-surface/90 p-4 text-[15px] text-text-main placeholder:text-text-muted/50 focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </Card>

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/cases')} fullWidth>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting} fullWidth>
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Briefcase size={18} />
                Create Case
              </>
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};

export default AddFuneralCase;
