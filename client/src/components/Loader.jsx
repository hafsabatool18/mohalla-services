import { useEffect, useState } from 'react';
import useOnlineStatus from '../hooks/useOnlineStatus';

const Loader = ({ showConnectionHint = true }) => {
  const [stage, setStage] = useState(0);
  const online = useOnlineStatus();
  const offline = !online;
  const [loadingStartedAt] = useState(() => Date.now());

  useEffect(() => {
    const elapsed = Date.now() - loadingStartedAt;
    const stillAfter = offline ? 5000 : 15000;
    const connectionAfter = offline ? 15000 : 60000;
    const stillLoadingTimer = setTimeout(() => setStage(1), Math.max(0, stillAfter - elapsed));
    const connectionHintTimer = showConnectionHint
      ? setTimeout(() => setStage(2), Math.max(0, connectionAfter - elapsed))
      : null;
    return () => {
      clearTimeout(stillLoadingTimer);
      if (connectionHintTimer) clearTimeout(connectionHintTimer);
    };
  }, [offline, loadingStartedAt, showConnectionHint]);

  return (
    <div className={`app-loader app-loader-stage-${stage}`} role='status' aria-live='polite' aria-atomic='true'>
      {stage < 2 && <span className='loading loading-spinner loading-lg text-primary' aria-hidden='true' />}
      {stage === 1 && <span className='loader-message'>Still loading, please wait.</span>}
      {stage === 2 && <p className='loader-message'>This is taking longer than expected. Please check your internet connection and try again.</p>}
    </div>
  );
};

export default Loader;
