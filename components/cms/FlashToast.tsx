"use client";

import { useCallback, useEffect, useRef } from "react";

import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { dismissFlash } from "@/src/lib/redux/slices/notificationsSlice";
import type { FlashType } from "@/src/lib/redux/slices/notificationsSlice";

const DURATION_BY_TYPE: Record<FlashType, number> = {
  error: 5000,
  warning: 5000,
  success: 4000,
  info: 4000,
};

const TYPE_CLASSES: Record<FlashType, string> = {
  error: "bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]",
  warning: "bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]",
  success: "bg-[#ECFEFF] border-[#0E7C7B] text-[#115E59]",
  info: "bg-[#EFF6FF] border-[#93C5FD] text-[#1E3A8A]",
};

const TYPE_ICON: Record<FlashType, string> = {
  error:
    '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />',
  warning:
    '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3" />',
  success:
    '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />',
  info:
    '<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />',
};

export default function FlashToast() {
  const dispatch = useAppDispatch();
  const flashes = useAppSelector((state) => state.notifications.flashes);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      dispatch(dismissFlash(id));
    },
    [dispatch, clearTimer],
  );

  useEffect(() => {
    flashes.forEach((flash) => {
      if (timersRef.current.has(flash.id)) return;
      const duration = flash.duration ?? DURATION_BY_TYPE[flash.type];
      const timer = setTimeout(() => {
        dispatch(dismissFlash(flash.id));
      }, duration);
      timersRef.current.set(flash.id, timer);
    });
  }, [flashes, dispatch]);

  useEffect(() => {
    return () => {
      const timers = timersRef.current;
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  if (!flashes.length) return null;

  return (
    <div
      id="cms-flash-toasts"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
      aria-label="Notifications"
    >
      {flashes.map((flash) => {
        const isAlert = flash.type === "error" || flash.type === "warning";
        return (
          <div
            key={flash.id}
            id={`flash-${flash.id}`}
            className={cnToast(
              "pointer-events-auto flex items-start gap-3 rounded-md border p-3 text-sm shadow-lg min-w-[300px] max-w-md",
              TYPE_CLASSES[flash.type],
            )}
            role={isAlert ? "alert" : "status"}
            aria-live="polite"
          >
            <span className="shrink-0 mt-[2px]" aria-hidden="true">
              {TYPE_ICON[flash.type]}
            </span>
            <div className="flex-1">{flash.message}</div>
            <button
              type="button"
              onClick={() => dismiss(flash.id)}
              className="ml-2 shrink-0 rounded-md p-1 text-current hover:bg-current hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
              aria-label="Dismiss"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function cnToast(base: string, variant: string): string {
  return `${base} ${variant}`.trim();
}