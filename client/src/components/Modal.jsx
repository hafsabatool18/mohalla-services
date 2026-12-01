// Modal.jsx
const Modal = ({ open, title, onClose, children }) => {
  if (!open) return null;
  return (
    <div className='modal modal-open' role='dialog' aria-modal='true' aria-label={title}>
      <div className='modal-box'>
        <h3 className='font-bold text-lg mb-3'>{title}</h3>
        {children}
        <div className='modal-action'>
          <button type='button' className='btn btn-ghost' onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default Modal;