"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

type ResumeChooserProps = {
  techUrl?: string;
  growthUrl?: string;
  className?: string;
};

/**
 * The "resume" nav button. With both resumes uploaded it asks which one to
 * open; with only one it opens that one directly.
 */
export default function ResumeChooser({ techUrl, growthUrl, className }: ResumeChooserProps) {
  const [open, setOpen] = useState(false);
  // true in the browser, false during server render (portals need document.body)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Lock page scroll and close on Escape while the question is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onlyUrl = techUrl && growthUrl ? null : techUrl || growthUrl;

  // One resume (or none yet): a plain link, no question needed.
  if (!techUrl || !growthUrl) {
    return (
      <a
        href={onlyUrl || "#"}
        target={onlyUrl ? "_blank" : undefined}
        rel={onlyUrl ? "noopener noreferrer" : undefined}
        className={className}
      >
        resume
      </a>
    );
  }

  return (
    <>
      <button type="button" className={`${className ?? ""} resume-trigger`} onClick={() => setOpen(true)}>
        resume
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="resume-chooser"
                className="art-reel-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-labelledby="resume-chooser-title"
              >
                <motion.div
                  className="resume-chooser"
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="resume-chooser-close"
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                  {/* Quiz-show layout: the question in a long hexagon bar, answers below. */}
                  <div className="quiz-row">
                    <div className="quiz-hex quiz-question">
                      <p id="resume-chooser-title" className="quiz-hex-inner">
                        Which of these resumes would you like to download?
                      </p>
                    </div>
                  </div>
                  <div className="quiz-row quiz-options">
                    {[
                      { letter: "A", label: "tech", url: techUrl },
                      { letter: "B", label: "growth", url: growthUrl },
                    ].map((option) => (
                      <a
                        key={option.letter}
                        href={option.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="quiz-hex quiz-option"
                        onClick={() => setOpen(false)}
                      >
                        <span className="quiz-hex-inner">
                          <span className="quiz-letter">◆ {option.letter}:</span> {option.label}
                        </span>
                      </a>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
