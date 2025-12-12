import React, { createContext, useCallback, useContext, useState } from "react";
import { IoClose } from "react-icons/io5";

type ToastType = "info" | "success" | "error";
export type ToastItem = { id: string; message: string; type?: ToastType; duration?: number };

type ToastCtx = { show: (message: string, type?: ToastType, duration?: number) => string; dismiss: (id: string) => void; };

const ToastContext = createContext<ToastCtx | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback((message: string, type: ToastType = "info", duration = 4000) => {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    const toast = { id, message, type, duration };
    setToasts((t) => [toast, ...t]);
    if (duration > 0) setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      <div className="fixed z-50 top-4 right-4 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map((t) => (
          <div key={t.id} className={`w-full px-4 py-3 rounded-lg shadow-lg ${t.type === "success" ? "bg-green-600 text-white" : t.type === "error" ? "bg-red-600 text-white" : "bg-white text-black"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="text-sm">{t.message}</div>
              <button onClick={() => dismiss(t.id)} className="text-xs opacity-80 ml-3"><IoClose /></button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};
