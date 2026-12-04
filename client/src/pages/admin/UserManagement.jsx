import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { getUsers, toggleUserStatus } from '../../services/userService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const UserManagement = () => {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [target, setTarget] = useState(null);       // User selected for an action.
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useFetch(() => getUsers({ search, role }), [search, role]);

  const confirm = async () => {
    setSaving(true);
    try {
      await toggleUserStatus(target._id);
      toast.success(target.isActive ? 'User deactivated' : 'User activated');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user');
    } finally {
      setSaving(false);
      setTarget(null);
    }
  };

  const users = data?.users || [];
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>User management</h1>
      <div className='grid gap-3 md:grid-cols-2 max-w-xl'>
        <FormField label='Search by name or email' name='search' value={search} onChange={(e) => setSearch(e.target.value)} />
        <FormField as='select' label='Role' name='role' value={role} onChange={(e) => setRole(e.target.value)}>
          <option value=''>All roles</option>
          <option value='customer'>Customer</option>
          <option value='provider'>Provider</option>
          <option value='admin'>Admin</option>
        </FormField>
      </div>

      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : users.length === 0 ? (
        <EmptyState message='No users found' />
      ) : (
        <div className='overflow-x-auto'>
          <table className='table'>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td className='capitalize'>{u.role}</td>
                  <td><span className={`badge ${u.isActive ? 'badge-success' : 'badge-error'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
                  <td><Button variant={u.isActive ? 'danger' : 'outline'} className='btn-sm' onClick={() => setTarget(u)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal open={!!target} loading={saving} onCancel={() => setTarget(null)} onConfirm={confirm}
        message={target ? `${target.isActive ? 'Deactivate' : 'Activate'} ${target.name}?` : ''} />
    </div>
  );
};

export default UserManagement;
