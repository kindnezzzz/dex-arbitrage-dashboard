import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

export default function useFetch(path, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    let alive = true;
    setLoading(true); setError(null);
    api(path).then((d) => { if (alive) { setData(d); setLoading(false); } }).catch((e) => { if (alive) { setError(e); setLoading(false); } });
    return () => { alive = false; };
  }, deps);
  useEffect(() => { const off = load(); return off; }, [load]);
  return { data, error, loading, reload: load };
}
