"use client";
import { useEffect, useId } from "react";
import { X } from "lucide-react";

/**
 * Centered dialog over a dimmed page. Escape and a click on the backdrop close
 * it; the page behind does not scroll while it is open.
 */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const titleId = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal__close" aria-label="Tutup" onClick={onClose}>
          <X size={18} />
        </button>
        <h2 id={titleId} className="modal__title">{title}</h2>
        {children}
      </div>
    </div>
  );
}
