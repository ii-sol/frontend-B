import { useEffect, useReducer, useState } from "react";

const idle = { status: "idle", data: null, error: null };

export function useResource(key, load, retainOnError = false) {
  const [revision, refresh] = useReducer((value) => value + 1, 0);
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    const { signal } = controller;
    setSnapshot((previous) => ({
      key,
      status: "loading",
      data: previous?.key === key ? previous.data : null,
      error: null,
    }));

    load(signal).then(
      (data) => {
        if (!signal.aborted) setSnapshot({ key, status: "ready", data, error: null });
      },
      (error) => {
        if (!signal.aborted) {
          setSnapshot((previous) => ({
            key, status: "error", data: retainOnError && previous?.key === key ? previous.data : null, error,
          }));
        }
      },
    );
    return () => controller.abort();
  }, [key, load, revision, retainOnError]);

  const visible = key === null ? idle : snapshot?.key === key ? snapshot : { ...idle, status: "loading" };
  return { ...visible, refresh };
}
