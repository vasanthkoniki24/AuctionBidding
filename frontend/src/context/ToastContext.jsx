import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10 }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: t.type === "error" ? "rgba(255,77,109,0.12)" : "rgba(0,229,160,0.10)",
            border: `1px solid ${t.type === "error" ? "rgba(255,77,109,0.3)" : "rgba(0,229,160,0.3)"}`,
            color: t.type === "error" ? "#FF4D6D" : "#00E5A0",
            borderRadius: 12, padding: "12px 18px", fontSize: 13, fontWeight: 500,
            maxWidth: 340, animation: "fadeIn 0.2s ease", boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
          }}>
            {t.type === "error" ? "✕ " : "✓ "}{t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);