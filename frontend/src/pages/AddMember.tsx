import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card, Button, Input } from '../components/UI';
import client from '../api/client';

interface Dependent {
  name: string;
  relation: string;
  age?: number;
}

const AddMember: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dependents, setDependents] = useState<Dependent[]>([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    emergencyContact: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addDependent = () => {
    setDependents([...dependents, { name: '', relation: '' }]);
  };

  const removeDependent = (index: number) => {
    setDependents(dependents.filter((_, i) => i !== index));
  };

  const updateDependent = (index: number, field: keyof Dependent, value: string | number) => {
    const updated = [...dependents];
    updated[index] = { ...updated[index], [field]: value };
    setDependents(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await client.post('/members', {
        ...formData,
        dependents: dependents.filter((d) => d.name && d.relation),
      });
      navigate('/members');
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to create member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl"
    >
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/members')}
          className="mb-4 flex items-center gap-2 text-sm font-medium text-text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft size={18} />
          Back to Members
        </button>
        <h1 className="font-headline text-3xl font-bold text-text-main">Add New Member</h1>
        <p className="text-text-muted">Add a new member to your Edir community</p>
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
            <User size={20} className="text-primary" />
            Personal Information
          </h2>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                icon={<User size={18} />}
              />
              <Input
                label="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                icon={<User size={18} />}
              />
            </div>

            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              icon={<Mail size={18} />}
            />

            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              icon={<Phone size={18} />}
            />

            <Input
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              icon={<MapPin size={18} />}
            />

            <Input
              label="Emergency Contact"
              name="emergencyContact"
              value={formData.emergencyContact}
              onChange={handleChange}
              icon={<AlertCircle size={18} />}
            />
          </div>
        </Card>

        <Card className="mb-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-headline text-lg font-semibold text-text-main">
              <Users size={20} className="text-primary" />
              Dependents
            </h2>
            <Button type="button" variant="outline" onClick={addDependent} className="h-9 px-3 text-sm">
              <Plus size={16} />
              Add
            </Button>
          </div>

          {dependents.length === 0 ? (
            <p className="text-center text-sm text-text-muted">No dependents added</p>
          ) : (
            <div className="space-y-4">
              {dependents.map((dependent, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex-1 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Name"
                        value={dependent.name}
                        onChange={(e) => updateDependent(index, 'name', e.target.value)}
                        className="h-11 rounded-lg border border-surface-border bg-surface px-3 text-sm text-text-main focus:border-primary/30 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Relation"
                        value={dependent.relation}
                        onChange={(e) => updateDependent(index, 'relation', e.target.value)}
                        className="h-11 rounded-lg border border-surface-border bg-surface px-3 text-sm text-text-main focus:border-primary/30 focus:outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Age (optional)"
                        value={dependent.age || ''}
                        onChange={(e) => updateDependent(index, 'age', parseInt(e.target.value) || 0)}
                        className="h-11 rounded-lg border border-surface-border bg-surface px-3 text-sm text-text-main focus:border-primary/30 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDependent(index)}
                    className="rounded-lg p-2 text-error transition-colors hover:bg-error/10"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/members')} fullWidth>
            Cancel
          </Button>
          <Button type="submit" disabled={loading} fullWidth>
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Plus size={18} />
                Add Member
              </>
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};

export default AddMember;
