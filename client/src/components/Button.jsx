const variants = {
  primary: 'btn-primary',
  outline: 'btn-outline btn-primary',
  danger: 'btn-error',
  ghost: 'btn-ghost',
};

const Button = ({ children, loading = false, variant = 'primary', className = '', type = 'button', ...rest }) => (
  <button type={type} {...rest} className={`btn ${variants[variant]} ${className}`} disabled={loading || rest.disabled}>
    {loading && <span className='loading loading-spinner loading-sm' />}
    {children}
  </button>
);

export default Button;