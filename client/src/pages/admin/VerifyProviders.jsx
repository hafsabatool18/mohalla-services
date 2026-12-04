import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { approveProvider, getProvidersForAdmin, rejectProvider } from '../../services/providerService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const tabs = ['pending', 'approved', 'rejected'];

const VerifyProviders = () => {
  const [status, setStatus] = useState('pending');
  const { data, loading, error, reload } = useFetch(() => getProvidersForAdmin(status), [status]);
  const [viewing, setViewing] = useState(null);       // Provider whose identity document is open.
  const [approving, setApproving] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [saving, setSaving] = useState(false);

  const run = async (action, okMessage) => {
    setSaving(true);
    try {
      await action();
      toast.success(okMessage);
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
      setApproving(null);
      setRejecting(null);
      setReason('');
    }
  };

  const submitReject = (e) => {
    e.preventDefault();
    if (!reason.trim()) return setReasonError('Rejection reason is required');
    setReasonError('');
    run(() => rejectProvider(rejecting._id, reason.trim()), 'Provider rejected');
  };

  const list = data || [];
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>Verify providers</h1>
      <div role='tablist' className='tabs tabs-boxed w-fit'>
        {tabs.map((t) => (
          <button key={t} role='tab' aria-selected={status === t} className={`tab capitalize ${status === t ? 'tab-active' : ''}`}
            onClick={() => setStatus(t)}>{t}</button>
        ))}
      </div>

      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : list.length === 0 ? (
        <EmptyState message={`No ${status} providers`} />
      ) : (
        <div className='overflow-x-auto'>
          <table className='table'>
            <thead><tr><th>Name</th><th>Trade</th><th>City</th><th>CNIC number</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td>{p.user.name}</td>
                  <td>{p.category.name}</td>
                  <td>{p.city.name}</td>
                  <td>{p.cnicNumber}</td>
                  <td className='flex flex-wrap gap-2'>
                    <Button variant='ghost' className='btn-sm' onClick={() => setViewing(p)}>View CNIC</Button>
                    {status === 'pending' && <>
                      <Button className='btn-sm' onClick={() => setApproving(p)}>Approve</Button>
                      <Button variant='danger' className='btn-sm' onClick={() => setRejecting(p)}>Reject</Button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!viewing} title='CNIC image' onClose={() => setViewing(null)}>
        {viewing && <img src={viewing.cnicImage} alt={`CNIC of ${viewing.user.name}`} className='w-full rounded border' />}
      </Modal>

      <ConfirmModal open={!!approving} loading={saving} confirmText='Approve' onCancel={() => setApproving(null)}
        message={approving ? `Approve ${approving.user.name}? They will appear in search.` : ''}
        onConfirm={() => run(() => approveProvider(approving._id), 'Provider approved')} />

      <Modal open={!!rejecting} title='Reject provider' onClose={() => { setRejecting(null); setReason(''); setReasonError(''); }}>
        <form onSubmit={submitReject} noValidate className='space-y-3'>
          <FormField as='textarea' label='Reason (the provider will see this)' name='reason' rows={3}
            value={reason} onChange={(e) => setReason(e.target.value)} error={reasonError} />
          <Button type='submit' variant='danger' loading={saving}>Reject</Button>
        </form>
      </Modal>
    </div>
  );
};

export default VerifyProviders;
