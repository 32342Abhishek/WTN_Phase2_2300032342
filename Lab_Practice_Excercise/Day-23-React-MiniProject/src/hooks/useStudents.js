import { useCallback, useEffect, useState } from 'react';
import { studentApi, describeError } from '../services/studentApi.js';
// Shared data hook: loads students once, exposes loading/error and reload.
export default function useStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true); setError('');
    try { setStudents(await studentApi.getAll()); }
    catch (e) { setError(describeError(e)); setStudents([]); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { students, loading, error, reload };
}
