import React, { useLayoutEffect, useRef } from "react";
import clsx from "clsx";
import { tabbable } from "tabbable";

// Track only our open dialogs, per owning document. In a simultaneous
// nested mount, React runs child layout effects before parent effects.
const openDialogs = new WeakMap<Document, HTMLDivElement[]>();

function isTopDialog(dialog: HTMLDivElement | null): boolean {
  if (!dialog) return false;
  const stack = openDialogs.get(dialog.ownerDocument);
  return !!stack && stack[stack.length - 1] === dialog;
}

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
    let stack = openDialogs.get(doc);
    if (!stack) {
      stack = [];
      openDialogs.set(doc, stack);
    }
    const nested = stack.findIndex((other) => dialog.contains(other));
    stack.splice(nested === -1 ? stack.length : nested, 0, dialog);

    // Preserve focus already set by a child (for example an auto-focused input).
    const shouldRestore = !dialog.contains(previous);
    if (shouldRestore && isTopDialog(dialog)) dialog.focus();

    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.defaultPrevented || event.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || !isTopDialog(dialog)) return;

      // Recompute after every keypress: children can be added, disabled,
      // hidden or reordered while the dialog remains open.
      const candidates = tabbable(dialog);
      const active = candidates.findIndex((candidate) => candidate === doc.activeElement);
      if (candidates.length === 0 || active === -1 ||
          (event.shiftKey ? active === 0 : active === candidates.length - 1)) {
        event.preventDefault();
        const next = event.shiftKey ? candidates[candidates.length - 1] : candidates[0];
        (next ?? dialog).focus();
      }
    };
    doc.addEventListener("keydown", handleTab);
    return () => {
      doc.removeEventListener("keydown", handleTab);
      const wasTop = isTopDialog(dialog);
      const index = stack.indexOf(dialog);
      if (index !== -1) stack.splice(index, 1);
      if (stack.length === 0) openDialogs.delete(doc);

      const current = doc.activeElement;
      if (wasTop &&
          (current === doc.body || dialog.contains(current))) {
        const remaining = stack[stack.length - 1];
        if (shouldRestore && previous?.isConnected && typeof previous.focus === "function" &&
            (!remaining || remaining.contains(previous))) {
          previous.focus();
        } else {
          remaining?.focus();
        }
      }
    };
  }, [open]);

  if (!open) return null;
  // Do not claim aria-modal: this component contains ordinary keyboard
  // Tab navigation, but cannot make all arbitrary background content inert.
  const closeIfTop = () => {
    if (isTopDialog(dialogRef.current)) onClose();
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={closeIfTop}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing ||
              !isTopDialog(dialogRef.current)) return;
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
          onClick={closeIfTop}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
};
