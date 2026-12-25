import { useState } from "react";
import type { ReactNode } from "react";

import TermsModal from "./terms";

interface TermsAndPageBlockerProps {
  children: ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  variant?: "doctor" | "patient" | "general";
  storageKey?: string;
  onAccept?: () => void;
  onDecline?: () => void;
}

export default function TermsAndPageBlocker({
  children,
  pageTitle = "Welcome",
  pageDescription = "Please accept the terms to continue",
  variant = "general",
  storageKey = "termsAccepted",
  onAccept,
  onDecline,
}: TermsAndPageBlockerProps) {
  const [termsAccepted, setTermsAccepted] = useState(
    () => localStorage.getItem(storageKey) === "true",
  );
  const [showTermsModal, setShowTermsModal] = useState(!termsAccepted);

  const handleAccept = () => {
    setTermsAccepted(true);
    setShowTermsModal(false);
    localStorage.setItem(storageKey, "true");
    if (onAccept) onAccept();
  };

  const handleDecline = () => {
    setShowTermsModal(false);
    if (onDecline) onDecline();
  };

  return (
    <div className="terms-and-page-blocker">
      {!termsAccepted && (
        <div className="tap-blocker-overlay">
          <div className="tap-blocker-card">
            <div className="tap-blocker-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <h2>{pageTitle}</h2>
            <p>{pageDescription}</p>
            <button className="tap-accept-terms-btn" onClick={() => setShowTermsModal(true)}>
              <i className="fas fa-file-contract"></i> View & Accept Terms
            </button>
            <button className="tap-decline-btn" onClick={handleDecline}>
              <i className="fas fa-times"></i> Decline & Go Back
            </button>
          </div>
        </div>
      )}

      <div
        className={`tap-page-content ${!termsAccepted ? "tap-disabled" : ""}`}
        style={{
          opacity: !termsAccepted ? 0.4 : 1,
          pointerEvents: !termsAccepted ? "none" : "auto",
          filter: !termsAccepted ? "blur(2px)" : "none",
        }}
      >
        {children}
      </div>

      <TermsModal
        isOpen={showTermsModal}
        onAccept={handleAccept}
        onDecline={handleDecline}
        variant={variant}
      />
    </div>
  );
}
