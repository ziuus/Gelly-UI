import React, { useLayoutEffect, useRef } from "react";
import clsx from "clsx";

export interface GellyModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export const GellyModal: React.FC<GellyModalProps> = ({
  open,
  onClose,
  children,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const doc = dialog.ownerDocument;
    const previous = doc.activeElement as HTMLElement | null;
    // Preserve focus already set by a child (for example an auto-focused input).
    if (dialog.contains(previous)) return;

    dialog.focus();
    return () => {
      const current = doc.activeElement;
      if (previous?.isConnected && typeof previous.focus === "function" &&
          (current === doc.body || dialog.contains(current))) {
        previous.focus();
      }
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
        className={clsx(
          "rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl p-8 max-w-lg w-full relative transition-all duration-300",
          className
        )}
        onClick={e => e.stopPropagation()}
      >
        {children}
        <button
          type="button"
          className="absolute top-4 right-4 text-white text-xl"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
};
