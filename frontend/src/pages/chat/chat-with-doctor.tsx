import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { chatRepository } from "../../repositories/chat";
import type { ChatResponse, Message } from "../../types/chat";

export default function ChatWithDoctor() {
  const { chatId } = useParams<{ chatId: string }>();
  const navigate = useNavigate();
  const [chat, setChat] = useState<ChatResponse | null>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (chatId) {
      chatRepository
        .getChat(Number(chatId))
        .then((res) => {
          setChat(res.data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [chatId]);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [chat?.messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async () => {
    if (!chatId || !input.trim()) return;

    const text = input.trim();
    setInput("");
    setIsTyping(true);

    setChat((prev) =>
      prev
        ? {
            ...prev,
            messages: [
              ...prev.messages,
              {
                id: Date.now(),
                content: text,
                sender_patient: true,
                timestamp: new Date().toISOString(),
              },
            ],
          }
        : prev,
    );

    try {
      await chatRepository.sendMessage(Number(chatId), text);
    } catch (err) {
      console.error("Failed to send message", err);
      setInput(text);
      setChat((prev) => (prev ? { ...prev, messages: prev.messages.slice(0, -1) } : prev));
      alert("Your message could not be sent. Please try again.");
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  const formatDateHeader = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
    }
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    messages.forEach((message) => {
      const dateKey = new Date(message.timestamp).toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(message);
    });
    return groups;
  };

  if (loading) {
    return (
      <div className="chat-loading">
        <div className="loading-spinner"></div>
        <p>Loading conversation...</p>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="chat-error">
        <div className="error-card">
          <i className="fas fa-comment-slash"></i>
          <h3>Chat Not Found</h3>
          <p>The conversation you're looking for doesn't exist.</p>
          <button onClick={() => navigate("/patient/dashboard")}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const groupedMessages = groupMessagesByDate(chat.messages);
  const sortedDates = Object.keys(groupedMessages).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime(),
  );

  return (
    <div className="chat-with-doctor">
      <div className="chat-container">
        <div className="chat-header">
          <button className="back-btn" onClick={() => navigate("/patient/dashboard")}>
            <i className="fas fa-arrow-left"></i>
          </button>

          <div className="header-info">
            <div className="doctor-avatar">
              <img src={chat.doctor_picture || "/images/profile.jpg"} alt={chat.doctor_name} />
              <div className="status-dot online"></div>
            </div>
            <div className="doctor-details">
              <h2>{chat.doctor_name}</h2>
              <p>Psychiatrist</p>
            </div>
          </div>

          <div className="header-actions">
            <button className="action-btn" title="Call">
              <i className="fas fa-phone-alt"></i>
            </button>
            <button className="action-btn" title="Video Call">
              <i className="fas fa-video"></i>
            </button>
            <button className="action-btn" title="Doctor Profile">
              <i className="fas fa-user-md"></i>
            </button>
          </div>
        </div>

        <div className="chat-messages" ref={chatBodyRef}>
          {sortedDates.map((dateKey) => (
            <div key={dateKey}>
              <div className="date-divider">
                <span>{formatDateHeader(dateKey)}</span>
              </div>

              {groupedMessages[dateKey].map((msg: Message) => {
                const isCurrentUser = msg.sender_patient === true;

                return (
                  <div
                    key={msg.id}
                    className={`message ${isCurrentUser ? "sent-message" : "received-message"}`}
                  >
                    <div className="message-bubble">
                      <div className="message-text">{msg.content}</div>
                      <div className="message-time">
                        {formatTime(msg.timestamp)}
                        {isCurrentUser && <i className="fas fa-check-double read-status"></i>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {isTyping && (
            <div className="message received-message typing">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
        </div>

        <div className="chat-input-area">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder={`Message ${chat.doctor_name}...`}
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
            <span>Private conversation • Only you and your doctor can read it</span>
          </div>
        </div>
      </div>
    </div>
  );
}
