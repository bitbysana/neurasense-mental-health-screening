import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import type { TestData } from "../../types/symptoms";
import { testRepository } from "../../repositories/test";

export default function TestPage() {
  const { testName } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState<TestData | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [testInfo] = useState(() => ({
    testNo: `TEST-${Date.now().toString().slice(-6)}`,
    date: new Date().toISOString().split("T")[0],
  }));
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAllPreview, setShowAllPreview] = useState(false);

  useEffect(() => {
    testRepository
      .getTest(testName!)
      .then((res) => {
        setTest(res.data);
        setAnswers(new Array(res.data.questions.length).fill(-1));
      })
      .catch(() => setTest(null))
      .finally(() => setLoading(false));
  }, [testName]);

  const selectAnswer = (questionIndex: number, value: number) => {
    const updated = [...answers];
    updated[questionIndex] = value;
    setAnswers(updated);
  };

  const goToNextQuestion = () => {
    if (currentQuestionIndex < test!.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isAllAnswered = () => {
    return answers.every((a) => a !== -1);
  };

  const submitTest = async () => {
    if (!isAllAnswered()) {
      alert("Please answer all questions before submitting.");
      return;
    }

    const payload = Object.fromEntries(answers.map((v, i) => [`q${i}`, v]));
    try {
      const res = await testRepository.submitTest(testName!, payload);
      navigate("/tests/result", { state: res.data });
    } catch {
      alert("Your answers could not be submitted. Please try again.");
    }
  };

  const handleStartTest = () => {
    if (acceptedTerms) {
      setTestStarted(true);
    }
  };

  if (loading) {
    return (
      <div className="test-loading">
        <div className="loading-spinner"></div>
        <p>Loading assessment...</p>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="test-error">
        <div className="error-card">
          <i className="fas fa-file-alt"></i>
          <h3>Test Not Found</h3>
          <p>The assessment you're looking for doesn't exist.</p>
          <button onClick={() => navigate("/patient/dashboard")}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const answeredCount = answers.filter((a) => a !== -1).length;
  const progress = Math.round((answeredCount / test.questions.length) * 100);

  if (!testStarted) {
    return (
      <div className="test-info-page">
        <div className="test-info-container">
          <div className="test-info-header">
            <div className="header-logo">
              <img src="/images/r-logo.png" alt="NeuraSense" />
              <span>NeuraSense Assessment</span>
            </div>
            <div className="header-details">
              <div className="detail-item">
                <i className="fas fa-hashtag"></i>
                <span>{testInfo.testNo}</span>
              </div>
              <div className="detail-item">
                <i className="fas fa-calendar-alt"></i>
                <span>{testInfo.date}</span>
              </div>
            </div>
          </div>

          <div className="test-info-content">
            <div className="test-title-section">
              <div className="test-icon">
                <i className="fas fa-clipboard-list"></i>
              </div>
              <h1>{test.title}</h1>
              <p>{test.discription}</p>
            </div>

            <div className="info-cards-grid">
              <div className="info-card">
                <div className="card-icon patient">
                  <i className="fas fa-user-circle"></i>
                </div>
                <h3>Patient Information</h3>
                <div className="card-content">
                  <p>
                    <strong>Name:</strong> {test.patient_name || "Current Patient"}
                  </p>
                  <p>
                    <strong>Assessment ID:</strong> {testInfo.testNo}
                  </p>
                </div>
              </div>

              <div className="info-card">
                <div className="card-icon test">
                  <i className="fas fa-brain"></i>
                </div>
                <h3>About This Test</h3>
                <div className="card-content">
                  <p>
                    <strong>Questions:</strong> {test.questions.length} questions
                  </p>
                  <p>
                    <strong>Time:</strong> ~{Math.ceil(test.questions.length * 0.5)} minutes
                  </p>
                  <p>
                    <strong>Mode:</strong> One question at a time
                  </p>
                </div>
              </div>

              <div className="info-card">
                <div className="card-icon instructions">
                  <i className="fas fa-info-circle"></i>
                </div>
                <h3>Instructions</h3>
                <div className="card-content">
                  <ul>
                    <li>Read each question carefully</li>
                    <li>Select the option that best describes you</li>
                    <li>Use Next/Previous to navigate</li>
                    <li>Answer all questions to get accurate results</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="questions-preview">
              <div className="preview-header">
                <i className="fas fa-table-list"></i>
                <h3>Assessment Overview</h3>
                <span className="question-count">{test.questions.length} questions total</span>
              </div>

              <div className="questions-mini-list">
                {test.questions.slice(0, 5).map((question, idx) => (
                  <div key={idx} className="mini-question-item">
                    <span className="q-num">{idx + 1}</span>
                    <span className="q-text">
                      {question.length > 50 ? question.substring(0, 50) + "..." : question}
                    </span>
                  </div>
                ))}
                {test.questions.length > 5 && (
                  <div className="more-questions">
                    <i className="fas fa-ellipsis-h"></i>
                    <span>+ {test.questions.length - 5} more questions</span>
                  </div>
                )}
              </div>

              <button
                className="show-all-questions-btn"
                onClick={() => setShowAllPreview(!showAllPreview)}
              >
                <i className={`fas fa-chevron-${showAllPreview ? "up" : "down"}`}></i>
                {showAllPreview
                  ? "Show Less Questions"
                  : `Show All ${test.questions.length} Questions`}
              </button>

              {showAllPreview && (
                <div className="all-questions-list">
                  {test.questions.map((question, idx) => (
                    <div key={idx} className="all-question-item">
                      <span className="q-num">{idx + 1}</span>
                      <span className="q-text">{question}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="terms-section">
              <div className="terms-header">
                <i className="fas fa-shield-alt"></i>
                <h3>Terms & Conditions</h3>
              </div>
              <div className="terms-content">
                <ul>
                  <li>
                    This psychological test is for assessment purposes only and does not constitute
                    a medical diagnosis.
                  </li>
                  <li>All responses are confidential and will be stored securely.</li>
                  <li>Results should be interpreted by qualified professionals only.</li>
                  <li>By proceeding, you confirm that you have consented to this assessment.</li>
                </ul>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                  />
                  <span>I have read and accept the terms and conditions</span>
                </label>
              </div>
            </div>

            <div className="action-buttons">
              <button className="btn-cancel" onClick={() => navigate("/patient/dashboard")}>
                <i className="fas fa-times"></i> Cancel
              </button>
              <button className="btn-start" onClick={handleStartTest} disabled={!acceptedTerms}>
                <i className="fas fa-play"></i> Start Assessment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];
  const currentExplaiantion = test.explaination?.[currentQuestionIndex];

  return (
    <div className="test-taking-page">
      <div className="test-taking-container">
        <div className="test-taking-header">
          <div className="test-info">
            <h2>{test.title}</h2>
            <div className="test-meta">
              <span>
                <i className="fas fa-user"></i> {test.patient_name || "Patient"}
              </span>
              <span>
                <i className="fas fa-hashtag"></i> {testInfo.testNo}
              </span>
            </div>
          </div>
          <button
            className="exit-btn"
            onClick={() => {
              if (window.confirm("Are you sure you want to exit? Your progress will be lost.")) {
                navigate(-1);
              }
            }}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="progress-section">
          <div className="progress-stats">
            <span className="progress-label">Assessment Progress</span>
            <span className="progress-percentage">{progress}%</span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }}>
              <div className="progress-glow"></div>
            </div>
          </div>
          <div className="progress-counter">
            Question {currentQuestionIndex + 1} of {test.questions.length} • {answeredCount}{" "}
            answered
          </div>
        </div>

        <div className="single-question-container">
          <div className="question-card">
            <div className="question-number-badge">Question {currentQuestionIndex + 1}</div>
            <div className="question-text-large">{currentQuestion}</div>
            <div className="question-explain-large">{currentExplaiantion}</div>
          </div>

          <div className="options-list-large">
            {test.options.map((opt, optIdx) => (
              <label
                key={optIdx}
                className={`option-item ${currentAnswer === opt[1] ? "selected" : ""}`}
                onClick={() => selectAnswer(currentQuestionIndex, opt[1])}
              >
                <input
                  type="radio"
                  name={`question`}
                  value={opt[1]}
                  checked={currentAnswer === opt[1]}
                  onChange={() => {}}
                />
                <span className="option-marker">{String.fromCharCode(65 + optIdx)}</span>
                <span className="option-label">{opt[0]}</span>
                {currentAnswer === opt[1] && (
                  <span className="check-icon">
                    <i className="fas fa-check-circle"></i>
                  </span>
                )}
              </label>
            ))}
          </div>
        </div>

        <div className="navigation-section">
          <div className="nav-buttons">
            <button
              className="nav-btn prev"
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <i className="fas fa-arrow-left"></i> Previous
            </button>

            {currentQuestionIndex < test.questions.length - 1 ? (
              <button className="nav-btn next" onClick={goToNextQuestion}>
                Next <i className="fas fa-arrow-right"></i>
              </button>
            ) : (
              <button
                className={`submit-btn ${isAllAnswered() ? "ready" : "disabled"}`}
                onClick={submitTest}
                disabled={!isAllAnswered()}
              >
                {isAllAnswered() ? (
                  <>
                    <i className="fas fa-check-circle"></i> Submit Assessment
                  </>
                ) : (
                  <>
                    <i className="fas fa-clock"></i> {test.questions.length - answeredCount}{" "}
                    Remaining
                  </>
                )}
              </button>
            )}
          </div>

          <div className="question-navigator">
            {test.questions.map((_, idx) => (
              <button
                key={idx}
                className={`nav-dot ${currentQuestionIndex === idx ? "active" : ""} ${
                  answers[idx] !== -1 ? "answered" : ""
                }`}
                onClick={() => {
                  setCurrentQuestionIndex(idx);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                title={`Question ${idx + 1}${answers[idx] !== -1 ? " (Answered)" : " (Not answered)"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
