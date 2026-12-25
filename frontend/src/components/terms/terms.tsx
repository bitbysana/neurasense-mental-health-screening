import { useState } from "react";

interface TermsModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline?: () => void;
  variant?: "doctor" | "patient" | "general";
}

export default function TermsModal({
  isOpen,
  onAccept,
  onDecline,
  variant = "general",
}: TermsModalProps) {
  const [accepted, setAccepted] = useState(false);
  const [scrolledToBottom, setScrolledToBottom] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50;
    if (isBottom) {
      setScrolledToBottom(true);
    }
  };

  const handleAccept = () => {
    if (accepted && scrolledToBottom) {
      onAccept();
    }
  };

  const handleDecline = () => {
    if (onDecline) {
      onDecline();
    }
  };

  if (!isOpen) return null;

  const getVariantSpecificTerms = () => {
    if (variant === "doctor") {
      return {
        title: "Medical Professional Terms & Compliance",
        intro:
          "As a healthcare provider, you agree to the following terms regarding patient data, medical practice, and professional conduct.",
      };
    } else if (variant === "patient") {
      return {
        title: "Patient Terms & Privacy Agreement",
        intro:
          "As a patient, you agree to the following terms regarding your health information, consent for treatment, and data privacy.",
      };
    }
    return {
      title: "Terms & Conditions",
      intro: "Please read and accept the following terms to continue.",
    };
  };

  const variantData = getVariantSpecificTerms();

  return (
    <div className="terms-modal-overlay">
      <div className="terms-modal-container">
        <div className="terms-modal-header">
          <div className="header-icon">
            <i className="fas fa-shield-alt"></i>
          </div>
          <h2>{variantData.title}</h2>
          <p>{variantData.intro}</p>
        </div>

        <div className="terms-modal-body" onScroll={handleScroll}>
          <div className="terms-section">
            <h3>
              <i className="fas fa-lock"></i> 1. Data Protection & Privacy
            </h3>
            <p>
              Your personal and medical information can only be opened by you and the doctor linked
              to you. Uploaded documents are served through private links that expire. We do not
              share your personal information with third parties without your explicit consent,
              except as required by law.
            </p>
            <ul>
              <li>Your data is used solely for screening and consultation</li>
              <li>You have the right to access, correct, or delete your data</li>
              <li>Platform administrators can access records to run the service</li>
              <li>Messages are shown only in the chat between you and your doctor</li>
            </ul>
          </div>

          <div className="terms-section">
            <h3>
              <i className="fas fa-stethoscope"></i> 2. Medical Disclaimer
            </h3>
            <p>
              The information provided through this platform is for informational and assessment
              purposes only and does not constitute medical advice, diagnosis, or treatment. Always
              seek the advice of a qualified healthcare provider with any questions you may have
              regarding a medical condition.
            </p>
            <ul>
              <li>
                AI-generated recommendations are not a substitute for professional medical advice
              </li>
              <li>Emergency situations require immediate contact with local emergency services</li>
              <li>Doctors are verified by an administrator before patients are linked to them</li>
              <li>Assessment results should be interpreted by qualified professionals</li>
            </ul>
          </div>

          <div className="terms-section">
            <h3>
              <i className="fas fa-user-check"></i> 3. User Responsibilities
            </h3>
            <p>
              As a user of this platform, you agree to provide accurate and complete information,
              maintain the confidentiality of your account credentials, and use the service in
              compliance with all applicable laws.
            </p>
            <ul>
              <li>Provide truthful and accurate health information</li>
              <li>Maintain account security and notify us of unauthorized access</li>
              <li>Not misuse the platform or attempt to circumvent security measures</li>
              <li>Respect the privacy and confidentiality of other users</li>
            </ul>
          </div>

          {variant === "doctor" && (
            <div className="terms-section">
              <h3>
                <i className="fas fa-user-md"></i> 4. Professional Conduct
              </h3>
              <p>
                As a medical professional using this platform, you agree to maintain the highest
                standards of professional conduct, provide care within your scope of practice, and
                comply with all applicable medical regulations and ethical guidelines.
              </p>
              <ul>
                <li>Maintain valid and active medical licensure</li>
                <li>Provide services within your scope of practice</li>
                <li>Document patient interactions appropriately</li>
                <li>Respond to patient inquiries in a timely manner</li>
                <li>Maintain professional boundaries at all times</li>
              </ul>
            </div>
          )}

          <div className="terms-section">
            <h3>
              <i className="fas fa-credit-card"></i> 5. Payment & Billing Terms
            </h3>
            <p>
              The doctor confirms the fee before a live session. You pay outside the platform and
              upload a payment proof for the doctor to review.
            </p>
            <ul>
              <li>All fees are disclosed before service delivery</li>
              <li>The platform never asks for card details</li>
              <li>Agree on changes and cancellations with your doctor</li>
              <li>Refunds are arranged directly with your doctor</li>
            </ul>
          </div>

          <div className="terms-section">
            <h3>
              <i className="fas fa-globe"></i> 6. Project Status
            </h3>
            <p>
              NeuraSense is an academic final year project. It has not been audited or certified
              under healthcare regulations such as GDPR, HIPAA or PIPEDA.
            </p>
          </div>

          <div className="terms-section">
            <h3>
              <i className="fas fa-exclamation-triangle"></i> 7. Limitation of Liability
            </h3>
            <p>
              To the maximum extent permitted by law, NeuraSense and its affiliates shall not be
              liable for any indirect, incidental, special, consequential, or punitive damages
              arising from your use of the platform.
            </p>
          </div>

          <div className="terms-section">
            <h3>
              <i className="fas fa-gavel"></i> 8. Governing Law
            </h3>
            <p>
              These terms shall be governed by and construed in accordance with the laws of the
              jurisdiction where the service is provided, without regard to its conflict of law
              provisions.
            </p>
          </div>

          <div className="terms-section acceptance">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <span>
                I have read, understood, and agree to be bound by these Terms & Conditions,
                including the Privacy Policy and any applicable medical disclaimers.
              </span>
            </label>
          </div>
        </div>

        <div className="terms-modal-footer">
          <button className="btn-decline" onClick={handleDecline}>
            <i className="fas fa-times"></i> Decline
          </button>
          <button
            className={`btn-accept ${accepted && scrolledToBottom ? "active" : "disabled"}`}
            onClick={handleAccept}
            disabled={!accepted || !scrolledToBottom}
          >
            <i className="fas fa-check-circle"></i> Accept & Continue
          </button>
        </div>

        <div className="scroll-hint">
          {!scrolledToBottom && (
            <span>
              <i className="fas fa-arrow-down"></i> Please scroll to read all terms before accepting
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
