import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { getAllComplaints, updateComplaint } from '../../services/trustService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const tabs = [['', 'All'], ['open', 'Open'], ['in_progress', 'In progress'], ['resolved', 'Resolved']];

const ComplaintManagement = () => {
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useFetch(() => getAllComplaints(status), [status]);
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState({ status: 'open', resolutionNote: '' });
  const [noteError, setNoteError] = useState('');
  const [saving, setSaving] = useState(false);

  const openFor = (c) => {
    setTarget(c);
    setForm({ status: c.status, resolutionNote: c.resolutionNote || '' });
    setNoteError('');
  };

  const save = async (e) => {
    e.preventDefault();
    if (form.status === 'resolved' && !form.resolutionNote.trim()) return setNoteError('A resolution note is required');
    setSaving(true);
    try {
      await updateComplaint(target._id, form);
      toast.success('Complaint updated');
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update complaint');
    } finally {
      setSaving(false);
    }
  };

  const list = data || [];
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>Complaints</h1>
      <div role='tablist' className='tabs tabs-boxed w-fit max-w-full overflow-x-auto'>
        {tabs.map(([k, label]) => (
          <button key={k} role='tab' aria-selected={status === k} onClick={() => setStatus(k)}
            className={`tab whitespace-nowrap ${status === k ? 'tab-active' : ''}`}>{label}</button>
        ))}
      </div>

      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : list.length === 0 ? (
        <EmptyState message='No complaints here' />
      ) : (
        <div className='overflow-x-auto'>
          <table className='table'>
            <thead><tr><th>From</th><th>Against</th><th>Subject</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id}>
                  <td>{c.complainant.name}</td>
                  <td>{c.against?.name || '-'}</td>
                  <td>{c.subject}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td><Button variant='outline' className='btn-sm' onClick={() => openFor(c)}>Review</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!target} title='Review complaint' onClose={() => setTarget(null)}>
        {target && (
          <form onSubmit={save} noValidate className='space-y-3'>
            <p className='text-sm'>{target.description}</p>
            <FormField as='select' label='Status' name='status' value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value='open'>Open</option>
              <option value='in_progress'>In progress</option>
              <option value='resolved'>Resolved</option>
            </FormField>
            <FormField as='textarea' label='Resolution note' name='resolutionNote' rows={3} value={form.resolutionNote}
              onChange={(e) => setForm({ ...form, resolutionNote: e.target.value })} error={noteError} />
            <Button type='submit' loading={saving}>Save</Button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ComplaintManagement;