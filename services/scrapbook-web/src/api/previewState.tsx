import { useState, useCallback } from "react";

export type PreviewState = "data" | "loading" | "error" | "empty";

const STORAGE_KEY = "preview-state";

function getInitialState(): PreviewState {
  if (!import.meta.env.DEV) return "data";
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (stored === "loading" || stored === "error" || stored === "empty") return stored;
  return "data";
}

export function usePreviewState(): [PreviewState, (s: PreviewState) => void] {
  const [state, setState] = useState<PreviewState>(getInitialState);

  const setPreviewState = useCallback((s: PreviewState) => {
    sessionStorage.setItem(STORAGE_KEY, s);
    setState(s);
  }, []);

  return [state, setPreviewState];
}

export function PreviewStateSwitcher({
  state,
  onChange,
}: {
  state: PreviewState;
  onChange: (s: PreviewState) => void;
}) {
  if (!import.meta.env.DEV) return null;

  const states: PreviewState[] = ["data", "loading", "error", "empty"];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 12,
        right: 12,
        zIndex: 9999,
        display: "flex",
        gap: 4,
        background: "rgba(0,0,0,0.8)",
        padding: "6px 10px",
        borderRadius: 8,
        fontSize: 11,
      }}
    >
      {states.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          style={{
            background: s === state ? "#E74C6F" : "transparent",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: 4,
            padding: "2px 8px",
            cursor: "pointer",
            fontSize: 11,
          }}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
