import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { categoryApi, cityApi, getCategories, getCities } from '../../services/providerService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const NamedList = ({ title, load, api }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(null);
  const { data, loading, reload } = useFetch(load, []);

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Name is required');
    setError('');
    setSaving(true);
    try {
      await api.create(name.trim());
      toast.success(`${title} added`);
      setName('');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async () => {
    setSaving(true);
    try {
      await api.toggle(target._id);
      toast.success(`${title} updated`);
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update');
    } finally {
      setSaving(false);
      setTarget(null);
    }
  };

  const items = data || [];
  return (
    <section className='card bg-base-100 shadow p-5 space-y-3'>
      <h2 className='text-xl font-semibold'>{title}s</h2>
      <form onSubmit={add} noValidate className='flex items-start gap-2'>
        <div className='flex-1'><FormField label={`New ${title.toLowerCase()} name`} name={`new-${title}`} value={name}
          onChange={(e) => setName(e.target.value)} error={error} /></div>
        <Button type='submit' loading={saving} className='mt-6'>Add</Button>
      </form>
      {loading ? <Loader /> : items.length === 0 ? <EmptyState message={`No ${title.toLowerCase()}s yet`} /> : (
        <ul className='divide-y'>
          {items.map((i) => (
            <li key={i._id} className='flex items-center justify-between py-2'>
              <span>{i.name} <span className={`badge ${i.isActive ? 'badge-success' : 'badge-ghost'}`}>{i.isActive ? 'Active' : 'Inactive'}</span></span>
              <Button variant='outline' className='btn-sm' onClick={() => setTarget(i)}>{i.isActive ? 'Deactivate' : 'Activate'}</Button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmModal open={!!target} loading={saving} onCancel={() => setTarget(null)} onConfirm={toggle}
        message={target ? `${target.isActive ? 'Deactivate' : 'Activate'} ${target.name}?` : ''} />
    </section>
  );
};

const ManageCategoriesCities = () => (
  <div className='space-y-4'>
    <h1 className='text-2xl font-bold'>Categories and cities</h1>
    <div className='grid gap-6 lg:grid-cols-2'>
      <NamedList title='Category' load={() => getCategories(true)} api={categoryApi} />
      <NamedList title='City' load={() => getCities(true)} api={cityApi} />
    </div>
  </div>
);

export default ManageCategoriesCities;