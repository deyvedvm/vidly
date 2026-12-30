import { useEffect, useState } from "react";

// `load` must be stable between renders: a function declared outside the
// component, or one wrapped in useCallback.
export default function useFetch(load) {
  const [result, setResult] = useState({ load });

  useEffect(() => {
    let ignore = false;

    load().then(
      (data) => !ignore && setResult({ load, data }),
      (error) => !ignore && setResult({ load, error }),
    );

    return () => {
      ignore = true;
    };
  }, [load]);

  // After `load` changes, the previous result no longer applies.
  const { data, error } = result.load === load ? result : {};

  const setData = (update) =>
    setResult((current) => ({ ...current, data: update(current.data) }));

  return { data, error, setData };
}
