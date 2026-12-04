// ConfirmModal.jsx
import Button from './Button';

const ConfirmModal = ({ open, message, onConfirm, onCancel, loading = false, confirmText = 'Yes, continue', cancelText = 'Cancel' }) => {
  if (!open) return null;
  return (
    <div className='modal modal-open' role='dialog' aria-modal='true' aria-labelledby='confirm-title'>
      <div className='modal-box'>
        <h3 id='confirm-title' className='font-bold text-lg'>Are you sure?</h3>
        <p className='py-3'>{message}</p>
        <div className='modal-action'>
          <Button variant='outline' onClick={onCancel}>{cancelText}</Button>
          <Button variant='danger' loading={loading} onClick={onConfirm}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;