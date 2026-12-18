import { useEffect, useRef, useState } from 'react';
import useOnlineStatus from '../hooks/useOnlineStatus';

const variants = {
  primary: 'btn-primary',
  outline: 'btn-outline btn-primary',
  danger: 'btn-error',
  ghost: 'btn-ghost',
};

const Button = ({ children, loading = false, loadingMode = 'default', resetKey = 0, variant = 'primary', className = '', type = 'button', onClick, ...rest }) => {
  const [stageState, setStageState] = useState({ resetKey, stage: 0 });
  const online = useOnlineStatus();
  const offline = !online;
  const loadingStartedAt = useRef(null);

  useEffect(() => {
    if (!loading) {
      loadingStartedAt.current = null;
      return undefined;
    }
    if (loadingStartedAt.current === null) loadingStartedAt.current = Date.now();
    const elapsed = Date.now() - loadingStartedAt.current;
    const stillAfter = loadingMode === 'connection' || offline ? 5000 : 15000;
    const connectionAfter = loadingMode === 'connection' ? 30000 : offline ? 15000 : 60000;
    const stillLoadingTimer = setTimeout(() => setStageState({ resetKey, stage: 1 }), Math.max(0, stillAfter - elapsed));
    const connectionHintTimer = setTimeout(() => setStageState({ resetKey, stage: 2 }), Math.max(0, connectionAfter - elapsed));
    return () => {
      clearTimeout(stillLoadingTimer);
      clearTimeout(connectionHintTimer);
    };
  }, [loading, loadingMode, offline, resetKey]);

  const loadingStage = stageState.resetKey === resetKey ? stageState.stage : 0;

  const handleClick = (event) => {
    if (!loading) {
      loadingStartedAt.current = Date.now();
      setStageState({ resetKey, stage: 0 });
    }
    onClick?.(event);
  };

  return (
    <span className={`button-loading-wrap ${className.split(/\s+/).includes('w-full') ? 'button-loading-wrap-full' : ''}`}>
      <button type={type} {...rest} onClick={handleClick} className={`btn ${variants[variant]} ${className}`} disabled={loading || rest.disabled}>
        {loading && loadingStage < 2 && <span className='loading loading-spinner loading-sm' aria-hidden='true' />}
        {children}
      </button>
      {loading && loadingStage === 1 && <span className='button-loading-note' role='status'>Still loading, please wait.</span>}
      {loading && loadingStage === 2 && loadingMode !== 'connection' && <span className='button-loading-note' role='status'>Please check your internet connection and try again.</span>}
    </span>
  );
};

export default Button;
