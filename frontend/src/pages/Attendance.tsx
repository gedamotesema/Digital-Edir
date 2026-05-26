import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Users,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  Save,
} from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface Member {
  id: string;
  firstName: string;
  lastName: string;
}

interface AttendanceRecord {
  _id?: string;
  memberId: string;
  attended: boolean;
}

const Attendance: React.FC = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCase, setSelectedCase] = useState('');
  const [cases, setCases] = useState<Array<{ id: string; memberId: { firstName: string; lastName: string } }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0 });

  useEffect(() => {
    fetchMembers();
    fetchOpenCases();
  }, []);

  useEffect(() => {
    if (selectedCase) {
      fetchAttendance();
    }
  }, [selectedCase, selectedDate]);

  const fetchMembers = async () => {
    try {
      const res = await client.get('/members', { params: { limit: 100 } });
      setMembers(res.data.data || []);
      // Initialize all as not marked
      const initial: Record<string, boolean> = {};
      res.data.data?.forEach((m: Member) => {
        initial[m.id] = false;
      });
      setAttendance(initial);
    } catch (err) {
      console.error('Failed to fetch members');
    }
  };

  const fetchOpenCases = async () => {
    try {
      const res = await client.get('/cases', { params: { limit: 50 } });
      const openCases = res.data.data?.filter((c: any) => c.status === 'OPEN') || [];
      setCases(openCases);
      if (openCases.length > 0) {
        setSelectedCase(openCases[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch cases');
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await client.get('/attendance', {
        params: { caseId: selectedCase, date: selectedDate },
      });
      const existing = res.data.data || [];
      const mapped: Record<string, boolean> = {};
      existing.forEach((a: any) => {
        mapped[a.memberId] = a.attended;
      });
      setAttendance((prev) => ({ ...prev, ...mapped }));
    } catch (err) {
      console.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (memberId: string) => {
    setAttendance((prev) => {
      const updated = { ...prev, [memberId]: !prev[memberId] };
      const present = Object.values(updated).filter(Boolean).length;
      setStats({
        total: members.length,
        present,
        absent: members.length - present,
      });
      return updated;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Only save records for members who are present (attended: true)
      // Absence is the default - we don't need to create records for absent members
      const presentRecords = Object.entries(attendance)
        .filter(([, attended]) => attended)
        .map(([memberId]) => ({
          caseId: selectedCase,
          memberId,
          attended: true,
          date: new Date(selectedDate).toISOString(),
        }));

      // Save only present records
      for (const record of presentRecords) {
        await client.post('/attendance', record);
      }

      alert(`Attendance saved! ${presentRecords.length} members marked as present.`);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const getPresentCount = () => Object.values(attendance).filter(Boolean).length;
  const getAbsentCount = () => members.length - getPresentCount();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-headline text-3xl font-bold text-text-main">Attendance</h1>
        <p className="text-text-muted">Mark member attendance for funeral cases</p>
      </div>

      {/* Case & Date Selection */}
      <Card className="mb-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Funeral Case *
            </label>
            <select
              value={selectedCase}
              onChange={(e) => setSelectedCase(e.target.value)}
              className="h-[52px] w-full rounded-xl border border-surface-border bg-surface/90 px-4 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
            >
              <option value="">Select a case</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.memberId?.firstName} {c.memberId?.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-[52px] w-full rounded-xl border border-surface-border bg-surface/90 pl-11 pr-4 text-[15px] text-text-main focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Stats - only show when a case is selected */}
      {selectedCase && (
        <div className="mb-6 grid grid-cols-3 gap-4">
          <Card className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Users size={20} />
            </div>
            <div>
              <p className="text-xl font-bold text-text-main">{members.length}</p>
              <p className="text-xs text-text-muted">Total</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success">
              <CheckCircle size={20} />
            </div>
            <div>
              <p className="text-xl font-bold text-text-main">{getPresentCount()}</p>
              <p className="text-xs text-text-muted">Present</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-text-muted/10 text-text-muted">
              <XCircle size={20} />
            </div>
            <div>
              <p className="text-xl font-bold text-text-main">{getAbsentCount()}</p>
              <p className="text-xs text-text-muted">Not marked</p>
            </div>
          </Card>
        </div>
      )}

      {/* No Case Selected */}
      {!selectedCase && (
        <Card className="py-12 text-center text-text-muted">
          <AlertCircle size={48} className="mx-auto mb-4" />
          <p className="text-lg font-medium">Select a funeral case</p>
          <p className="text-sm">Choose a case to mark attendance for</p>
        </Card>
      )}

      {/* Attendance List */}
      {selectedCase && (
        <Card className="mb-6 overflow-hidden p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : members.length === 0 ? (
            <div className="py-12 text-center text-text-muted">
              <Users size={48} className="mx-auto mb-4 opacity-30" />
              <p>No members found</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-border/60">
              {members.map((member) => (
                <div
                  key={member.id}
                  onClick={() => toggleAttendance(member.id)}
                  className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-surface-hover sm:p-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-lg font-semibold text-primary">
                      {member.firstName[0]}{member.lastName[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-text-main">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-sm text-text-muted">
                        {attendance[member.id] ? 'Present ✓' : 'Not marked (absent)'}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                      attendance[member.id]
                        ? 'bg-success text-white'
                        : 'bg-surface-border text-text-muted'
                    }`}
                  >
                    <CheckCircle size={18} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Save Button */}
      {selectedCase && (
        <Button onClick={handleSave} disabled={saving || loading} fullWidth>
          {saving ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              <Save size={18} />
              Save Attendance
            </>
          )}
        </Button>
      )}
    </motion.div>
  );
};

export default Attendance;
