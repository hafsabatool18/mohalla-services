// The field can render an input (default), select, or textarea.
const FormField = ({ label, name, type = 'text', as: Tag = 'input', error, children, ...rest }) => {
  const id = `field-${name}`;
  const cls = Tag === 'input' ? 'input' : Tag;
  return (
    <div className='form-control w-full'>
      <label htmlFor={id} className='label-text mb-1 block'>{label}</label>
      <Tag id={id} name={name} {...(Tag === 'input' ? { type } : {})} aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${cls} ${cls}-bordered w-full ${error ? `${cls}-error` : ''}`} {...rest}>
        {children}
      </Tag>
      {error && <p id={`${id}-error`} role='alert' className='text-error text-sm mt-1'>{error}</p>}
    </div>
  );
};

export default FormField;
