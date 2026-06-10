import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import styles from "./Toast.module.css";
const ToastContext = createContext(null);
let idCounter = 0;
export function ToastProvider({
  children
}) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const push = useCallback((message, type = "info") => {
    const id = ++idCounter;
    setToasts(prev => [...prev, {
      id,
      message,
      type
    }]);
    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
      timersRef.current.delete(id);
    }, 5000);
    timersRef.current.set(id, timer);
  }, []);
  const dismiss = useCallback(id => {
    const timer = timersRef.current.get(id);
    if (timer) clearTimeout(timer);
    timersRef.current.delete(id);
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(t => clearTimeout(t));
    };
  }, []);
  return <ToastContext.Provider value={{
    push,
    dismiss
  }}>
      {children}
      <div className={styles.container}>
        {toasts.map(t => <div key={t.id} className={`${styles.toast} ${styles[t.type]}`} onClick={() => dismiss(t.id)} role="alert">
            {t.message}
          </div>)}
      </div>
    </ToastContext.Provider>;
}
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}