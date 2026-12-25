import { useNavigate } from "react-router-dom";
import defaultAvatar from "/images/profile.jpg";
import { useEffect, useRef, useState } from "react";

import type { User } from "../../repositories/auth";
import { authRepository } from "../../repositories/auth";
import { CRISIS_REPLY, isCrisis } from "../../utils/safety";
import type { ChatbotResponse } from "../../types/symptoms";
import { chatbotRepository } from "../../repositories/chatbot";

interface Message {
  sender: "user" | "bot";
  text: string;
  testKey?: string;
  timestamp?: Date;
}

const MIN_WORDS = 9;

const CONNECTION_ERROR =
  "I can't process your message right now. Please try again in a moment. If you feel unsafe or might harm yourself, please contact a local crisis helpline or emergency service immediately.";

export default function ChatbotPage() {
  const [user, setUser] = useState<User | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hello! I'm your AI mental health assistant. Please describe how you've been feeling lately, and I'll help guide you to the right resources.",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const navigate = useNavigate();
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchUser = async () => {
      try {
        const response = await authRepository.getCurrentUser();
        if (isMounted) setUser(response.data);
      } catch (error) {
        console.error("Failed to fetch user", error);
        if (isMounted) setUser(null);
        navigate("/login");
      }
    };
    fetchUser();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const getAvatar = () => {
    if (!user) return defaultAvatar;
    if (user.profile_picture) return user.profile_picture;
    return defaultAvatar;
  };

  const addMessage = (message: Omit<Message, "timestamp">) => {
    setMessages((prev) => [...prev, { ...message, timestamp: new Date() }]);
  };

  const getReply = (text: string, data: ChatbotResponse): Omit<Message, "timestamp"> => {
    if (data.label === "CRISIS" || data.label === "NEUTRAL") {
      return { sender: "bot", text: data.doctor_reply ?? "" };
    }

    if (text.split(/\s+/).length < MIN_WORDS) {
      return {
        sender: "bot",
        text: "Thank you for sharing. Could you please provide more details about what you're experiencing? The more you share, the better I can help you.",
      };
    }

    if (isGarbageText(text)) {
      return {
        sender: "bot",
        text: "I couldn't understand that. Could you please describe your feelings or symptoms in more detail?",
      };
    }

    if (!data.test_key) return { sender: "bot", text: data.doctor_reply ?? "" };

    return { sender: "bot", text: "", testKey: data.test_key };
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    addMessage({ sender: "user", text });
    setInput("");
    setIsTyping(true);

    try {
      const res = await chatbotRepository.sendMessage(text);
      addMessage(getReply(text, res.data));
    } catch (error) {
      console.error(error);
      addMessage({ sender: "bot", text: isCrisis(text) ? CRISIS_REPLY : CONNECTION_ERROR });
    } finally {
      setIsTyping(false);
    }
  };

  const isGarbageText = (text: string): boolean => {
    const cleaned = text.trim().toLowerCase();
    if (!cleaned) return true;

    const words = cleaned.split(/\s+/);
    const totalChars = cleaned.length;

    const vowels = cleaned.match(/[aeiou]/g)?.length || 0;
    if (vowels / totalChars < 0.25) return true;

    const suspiciousWords = words.filter((w) => w.length > 3 && !/[aeiou]{1,}/.test(w));
    if (suspiciousWords.length / words.length > 0.4) return true;

    const counts: Record<string, number> = {};
    let repeatedWords = 0;
    for (const w of words) {
      counts[w] = (counts[w] || 0) + 1;
      if (counts[w] > 2) repeatedWords++;
    }
    if (repeatedWords / words.length > 0.25) return true;

    if (/(.)\1{4,}/.test(cleaned)) return true;

    let randomScore = 0;
    for (const w of words) {
      if (/[bcdfghjklmnpqrstvwxyz]{4,}/.test(w)) randomScore++;
    }
    if (randomScore / words.length > 0.3) return true;

    const nonAlpha = cleaned.replace(/[a-z\s]/g, "").length;
    if (nonAlpha / totalChars > 0.3) return true;

    return false;
  };

  const formatTime = (date?: Date) => {
    if (!date) return "";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chatbot-page">
      <div className="chatbot-container">
        <div className="chatbot-header">
          <div className="header-content">
            <div className="ai-avatar">
              <img src="/images/r-logo.png" alt="AI Assistant" />
              <div className="status-dot"></div>
            </div>
            <div className="header-info">
              <h2>NeuraSense AI Assistant</h2>
              <p>Your mental health companion</p>
            </div>
          </div>
          <button className="close-btn" onClick={() => navigate("/patient/dashboard")}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="chat-messages" ref={chatBodyRef}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message ${msg.sender === "user" ? "user-message" : "bot-message"}`}
            >
              <div className="message-avatar">
                {msg.sender === "bot" ? (
                  <img src="/images/r-logo.png" alt="AI" />
                ) : (
                  <img src={getAvatar()} alt="User" />
                )}
              </div>
              <div className="message-bubble">
                {msg.testKey ? (
                  <div className="message-text bot-recommendation">
                    <div className="recommendation-header">
                      <i className="fas fa-clipboard-list"></i>
                      <strong>Assessment Recommendation</strong>
                    </div>
                    <p>
                      Based on your symptoms, we recommend taking the <strong>{msg.testKey}</strong>{" "}
                      assessment.
                    </p>
                    <button
                      className="start-test-btn"
                      onClick={() => navigate(`/tests/${msg.testKey}`)}
                    >
                      Start Assessment <i className="fas fa-arrow-right"></i>
                    </button>
                    <div className="recommendation-note">
                      <i className="fas fa-shield-alt"></i>
                      <small>
                        This recommendation is based on your responses and is not a medical
                        diagnosis.
                      </small>
                    </div>
                  </div>
                ) : (
                  <div className="message-text">{msg.text}</div>
                )}
                <div className="message-time">{formatTime(msg.timestamp)}</div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="message bot-message typing-indicator">
              <div className="message-avatar">
                <img src="/images/r-logo.png" alt="AI" />
              </div>
              <div className="message-bubble">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="chat-input-area">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Describe how you're feeling... (e.g., I've been feeling anxious and having trouble sleeping)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
            />
            <button className="send-btn" onClick={sendMessage} disabled={!input.trim()}>
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
          <div className="input-hint">
            <i className="fas fa-lock"></i>
            <span>This assistant is a screening aid and does not replace a professional</span>
          </div>
        </div>
      </div>
    </div>
  );
}
