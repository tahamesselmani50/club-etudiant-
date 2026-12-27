import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';

export function useResource(path) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ path: null, data: null, error: '' });

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    api.get(path, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setState({ path, data, error: '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ path, data: null, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [path, version]);

  const current = path && state.path === path;
  return {
    data: current ? state.data : null,
    error: current ? state.error : '',
    loading: Boolean(path && !current),
    reload: () => setVersion((value) => value + 1),
  };
}
