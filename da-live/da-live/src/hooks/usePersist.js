import { useState, useEffect } from 'react';
import { load, save } from '../lib/storage';
export function usePersist(k, d) {
  const [v, s] = useState(() => load(k, d));
  useEffect(() => save(k, v), [k, v]);
  return [v, s];
}
