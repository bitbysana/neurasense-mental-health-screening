import { useState } from "react";

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
}

const steps: OnboardingStep[] = [
  {
    id: 1,
    title: "Welcome to NeuraSense",
    description:
      "Your personal AI-powered mental wellness companion. Get started on your journey to better mental health with our empathetic AI assistant.",
    videoUrl: "video7.mp4",
  },
  {
    id: 2,
    title: "AI-Powered Checkups",
    description:
      "Chat with our advanced AI that uses sentiment analysis and psychological frameworks to provide personalized recommendations based on your feelings.",
    videoUrl: "video8.mp4",
  },
  {
    id: 3,
    title: "Track Your Progress",
    description:
      "Monitor your mental wellness journey with detailed assessments, track your mood over time, and receive insights to help you grow.",
    videoUrl: "video9.mp4",
  },
  {
    id: 4,
    title: "Connect with Professionals",
    description:
      "Book live sessions with licensed therapists, get professional guidance, and access therapy resources all in one place.",
    videoUrl: "video5.mp4",
  },
];

interface OnboardingWizardProps {
  onComplete: () => void;
}

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem("onboardingSeen", "true");
    onComplete();
  };

  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-container">
        <button className="close-btn" onClick={handleComplete}>
          <i className="fas fa-times"></i>
        </button>

        <div className="text-side">
          <div className="content-wrapper">
            <div className="step-number">
              Step {currentStep + 1} of {steps.length}
            </div>
            <h2>{steps[currentStep].title}</h2>
            <p>{steps[currentStep].description}</p>
          </div>

          <div className="action-buttons">
            {currentStep > 0 && (
              <button className="btn-prev" onClick={handlePrevious}>
                <i className="fas fa-arrow-left"></i> Previous
              </button>
            )}
            <button className="btn-next" onClick={handleNext}>
              {isLastStep ? "Get Started" : "Next"}
              {!isLastStep && <i className="fas fa-arrow-right"></i>}
            </button>
          </div>

          <button className="skip-link" onClick={handleComplete}>
            Skip tutorial
          </button>

          <div className="bottom-indicators">
            {steps.map((_, idx) => (
              <button
                key={idx}
                className={`bottom-dot ${currentStep === idx ? "active" : ""} ${currentStep > idx ? "completed" : ""}`}
                onClick={() => setCurrentStep(idx)}
              />
            ))}
          </div>
        </div>

        <div className="video-side">
          <video
            key={steps[currentStep].videoUrl}
            className="onboarding-video"
            autoPlay
            muted
            loop
            playsInline
          >
            <source src={steps[currentStep].videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>
    </div>
  );
}
