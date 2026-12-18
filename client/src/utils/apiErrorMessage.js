const NETWORK_ERROR_PATTERN = /ENOTFOUND|ECONN|ETIMEDOUT|getaddrinfo|network error/i;

const apiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const serverMessage = error?.response?.data?.message || '';
  const networkFailure = error?.code === 'ECONNABORTED'
    || error?.code === 'ERR_NETWORK'
    || (error?.isAxiosError && !error?.response)
    || NETWORK_ERROR_PATTERN.test(serverMessage);

  if (networkFailure) return 'Check your internet connection and try again.';
  return serverMessage || fallback;
};

export default apiErrorMessage;
