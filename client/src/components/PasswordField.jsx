import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

// Same markup and classes as FormField, with a show/hide button inside the input.
const PasswordField = ({ label, name, error, ...rest }) => {
  const [show, setShow] = useState(false);
  const id = `field-${name}`;
  return (
    <div className='form-control w-full'>
      <label htmlFor={id} className='label-text mb-1 block'>{label}</label>
      <div className='pw-wrap'>
        <input id={id} name={name} type={show ? 'text' : 'password'} aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`input input-bordered w-full ${error ? 'input-error' : ''}`} {...rest} />
        <button type='button' className='pw-toggle' onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
          {show ? <FiEyeOff aria-hidden='true' /> : <FiEye aria-hidden='true' />}
        </button>
      </div>
      {error && <p id={`${id}-error`} role='alert' className='text-error text-sm mt-1'>{error}</p>}
    </div>
  );
};

export default PasswordField;