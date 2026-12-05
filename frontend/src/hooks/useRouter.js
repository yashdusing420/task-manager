import { useCallback, useEffect, useState } from 'react';

const readLocation = () => ({ pathname: window.location.pathname, search: window.location.search });

// A very small router: the app only has two pages, so no routing library is needed.
export function useRouter() {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    const onPopState = () => setLocation(readLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((url, { replace = false, state = null } = {}) => {
    window.history[replace ? 'replaceState' : 'pushState'](state, '', url);
    setLocation(readLocation());
  }, []);

  return { ...location, navigate };
}
