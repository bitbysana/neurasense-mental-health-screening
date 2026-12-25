import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";

import { contactRepository } from "../../repositories/contact";
import { CRISIS_REPLY, isCrisis, isNegated } from "../../utils/safety";

interface YouTubePlayer {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
}

interface YouTubePlayerEvent {
  target: YouTubePlayer;
  data: number;
}

interface YouTubePlayerOptions {
  videoId: string;
  playerVars?: {
    autoplay?: number;
    mute?: number;
    loop?: number;
    controls?: number;
    modestbranding?: number;
    rel?: number;
    showinfo?: number;
    playsinline?: number;
    playlist?: string;
  };
  events?: {
    onReady?: (event: YouTubePlayerEvent) => void;
    onError?: (event: YouTubePlayerEvent) => void;
    onStateChange?: (event: YouTubePlayerEvent) => void;
  };
}

interface YouTubeAPI {
  Player: new (elementId: string, options: YouTubePlayerOptions) => YouTubePlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

interface Message {
  text: string;
  isUser: boolean;
}

interface Card {
  id: number;
  title: string;
  previewVideo: string;
  url: string;
}

declare global {
  interface Window {
    YT: YouTubeAPI;
    onYouTubeIframeAPIReady: () => void;
  }
}

const RESPONSES: [RegExp, string][] = [
  [
    /\b(anxious|anxiety|nervous|panic|worried)\b/i,
    "It sounds like you're experiencing anxiety. Try the 5-4-3-2-1 grounding technique: name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste. A 5-minute mindful breathing session can also help.",
  ],
  [
    /\b(sad|depressed|depression|down|hopeless|lonely|empty)\b/i,
    "I hear that you're feeling low. Remember that small steps matter — consider reaching out to a friend or writing down one small win today. If this feeling stays, please talk to a professional.",
  ],
  [
    /\b(stress|stressed|overwhelmed|pressure)\b/i,
    "Stress can feel heavy. Try the 'STOP' skill: Stop, Take a breath, Observe your feelings, Proceed mindfully. Also, consider breaking tasks into tiny pieces. You're not alone",
  ],
  [
    /\b(tired|exhausted|sleep|insomnia)\b/i,
    "Rest is essential. Your energy matters. Consider a 10-minute power nap or a gentle walk outside. A consistent sleep schedule improves mood regulation.",
  ],
];

const POSITIVE_REPLY =
  "That's wonderful! Positive emotions build resilience. Keep nurturing what makes you feel good — maybe journaling or gratitude listing could amplify this state";

const DEFAULT_REPLY =
  "Thank you for sharing. For a proper screening, sign in and start a free checkup with our AI assistant. Until then, a short 'mood check-in' journal can help you notice how you feel.";

const getAIResponse = (message: string) => {
  if (isCrisis(message)) return CRISIS_REPLY;

  const match = RESPONSES.find(([pattern]) => pattern.test(message));
  if (match) return match[1];

  const isPositive = /\b(happy|great|good)\b/i.test(message) && !isNegated(message);
  return isPositive ? POSITIVE_REPLY : DEFAULT_REPLY;
};

export default function HomePage() {
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Hi! I'm your psychology AI. Tell me how you've been feeling lately, and I'll provide personalized recommendations.",
      isUser: false,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await contactRepository.sendMessage({
        name: formData.name,
        email: formData.email,
        msg: formData.message,
      });

      setFormSubmitted(true);
      setTimeout(() => setFormSubmitted(false), 3000);

      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("Contact form error:", error);
      alert("Failed to send message");
    }
  };

  const playerRefs = useRef<Map<number, YouTubePlayer>>(new Map());
  const fallbackVideoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());
  const isYoutubeAPILoading = useRef(false);
  const isInitialized = useRef(false);

  const nlpCards: Card[] = useMemo(
    () => [
      {
        id: 1,
        title: "NLP for mental health screening",
        previewVideo: "/video5.mp4",
        url: "https://youtu.be/V5Odh9Uf8pI?si=Bog22JYeEcYHI7Lm",
      },
      {
        id: 2,
        title: "Sentiment analysis in therapy sessions",
        previewVideo: "/video6.mp4",
        url: "https://youtu.be/o8oNB17ksB0?si=jY_CA9aKXwjlakxL",
      },
      {
        id: 3,
        title: "Emotion recognition using transformers",
        previewVideo: "/video7.mp4",
        url: "https://youtu.be/PEeJjWjHXbc?si=GenequMU7YImps1a",
      },
      {
        id: 4,
        title: "Mindfulness & AI — a new frontier",
        previewVideo: "/video8.mp4",
        url: "https://youtu.be/WJFTcp5beck?si=kXXDnuic5LX1IXRS",
      },
      {
        id: 5,
        title: "Building empathetic conversational agents",
        previewVideo: "/video9.mp4",
        url: "https://youtu.be/z86VPGACFsM?si=80sv_VdKVaiz9SeH",
      },
      {
        id: 6,
        title: "NLP for suicide risk detection",
        previewVideo: "/video10.mp4",
        url: "https://youtu.be/jzuqyRw3UGM?si=AQUhUAx-sS-0fkkx",
      },
      {
        id: 7,
        title: "Cognitive behavioral therapy & chatbots",
        previewVideo: "/video11.mp4",
        url: "https://youtu.be/TW7h71L-y1A?si=RIbBfzHLF3PVhq69",
      },
    ],
    [],
  );

  const scrollLeft = () => {
    if (wrapperRef.current) {
      wrapperRef.current.scrollBy({ left: -380, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (wrapperRef.current) {
      wrapperRef.current.scrollBy({ left: 380, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (window.location.hash === "#contact") {
      document.getElementById("contact")?.scrollIntoView();
    }
  }, []);

  const showFallbackVideo = useCallback((cardId: number) => {
    const player = playerRefs.current.get(cardId);
    if (player) {
      try {
        player.destroy();
      } catch (e) {
        console.error("Error destroying player:", e);
      }
      playerRefs.current.delete(cardId);
    }

    const playerContainer = document.getElementById(`youtube-container-${cardId}`);
    if (playerContainer) {
      playerContainer.style.display = "none";
    }

    const fallbackVideo = fallbackVideoRefs.current.get(cardId);
    if (fallbackVideo) {
      fallbackVideo.style.display = "block";
      fallbackVideo.play().catch((err) => {
        console.error("Auto-play failed:", err);
      });
    }
  }, []);

  const initYouTubePlayer = useCallback(
    (cardId: number, youtubeId: string) => {
      if (playerRefs.current.get(cardId)) {
        return;
      }

      const createPlayer = () => {
        const container = document.getElementById(`youtube-container-${cardId}`);
        if (!container) {
          console.error(`Container not found for card ${cardId}`);
          showFallbackVideo(cardId);
          return;
        }

        const timeoutId = setTimeout(() => {
          if (!playerRefs.current.get(cardId)) {
            showFallbackVideo(cardId);
          }
        }, 8000);

        try {
          const player = new window.YT.Player(`youtube-container-${cardId}`, {
            videoId: youtubeId,
            playerVars: {
              autoplay: 1,
              mute: 1,
              loop: 1,
              controls: 0,
              modestbranding: 1,
              rel: 0,
              showinfo: 0,
              playsinline: 1,
              playlist: youtubeId,
            },
            events: {
              onReady: (event: YouTubePlayerEvent) => {
                clearTimeout(timeoutId);
                event.target.playVideo();
              },
              onError: (event: YouTubePlayerEvent) => {
                console.error(`YouTube error for card ${cardId}:`, event.data);
                clearTimeout(timeoutId);
                showFallbackVideo(cardId);
              },
              onStateChange: (event: YouTubePlayerEvent) => {
                if (event.data === window.YT.PlayerState.ENDED) {
                  const currentPlayer = playerRefs.current.get(cardId);
                  if (currentPlayer) {
                    currentPlayer.playVideo();
                  }
                }
              },
            },
          });
          playerRefs.current.set(cardId, player);
        } catch (error) {
          console.error(`Error creating YouTube player for card ${cardId}:`, error);
          clearTimeout(timeoutId);
          showFallbackVideo(cardId);
        }
      };

      if (window.YT && window.YT.Player) {
        createPlayer();
      } else {
        const checkInterval = setInterval(() => {
          if (window.YT && window.YT.Player) {
            clearInterval(checkInterval);
            createPlayer();
          }
        }, 100);

        setTimeout(() => {
          clearInterval(checkInterval);
          if (!playerRefs.current.get(cardId)) {
            console.error("YouTube API timeout for card", cardId);
            showFallbackVideo(cardId);
          }
        }, 10000);
      }
    },
    [showFallbackVideo],
  );

  const sendMessage = () => {
    const text = inputValue.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { text, isUser: true }]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse = getAIResponse(text);
      setMessages((prev) => [...prev, { text: aiResponse, isUser: false }]);
      setIsTyping(false);
    }, 700);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const loadYouTubeAPI = () => {
      return new Promise<void>((resolve) => {
        if (window.YT && window.YT.Player) {
          resolve();
          return;
        }

        if (isYoutubeAPILoading.current) {
          const checkInterval = setInterval(() => {
            if (window.YT && window.YT.Player) {
              clearInterval(checkInterval);
              resolve();
            }
          }, 100);
          return;
        }

        isYoutubeAPILoading.current = true;

        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName("script")[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

        window.onYouTubeIframeAPIReady = () => {
          resolve();
        };

        setTimeout(() => {
          if (!window.YT || !window.YT.Player) {
            console.error("YouTube API failed to load");
            resolve();
          }
        }, 10000);
      });
    };

    const initializePlayers = async () => {
      await loadYouTubeAPI();

      for (let i = 0; i < nlpCards.length; i++) {
        const card = nlpCards[i];
        const youtubeMatch = card.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
        const youtubeId = youtubeMatch ? youtubeMatch[1] : null;

        if (youtubeId) {
          setTimeout(() => {
            initYouTubePlayer(card.id, youtubeId);
          }, i * 300);
        }
      }
    };

    initializePlayers();

    const currentPlayerRefs = playerRefs.current;
    return () => {
      currentPlayerRefs.forEach((player, cardId) => {
        try {
          if (player && player.destroy) {
            player.destroy();
          }
        } catch (e) {
          console.error(`Error destroying player ${cardId}:`, e);
        }
      });
      currentPlayerRefs.clear();
    };
  }, [initYouTubePlayer, nlpCards]);

  return (
    <div className="homepage">
      <section className="hero2">
        <video autoPlay muted loop playsInline className="hero-video-2">
          <source src="/video8.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="hero-overlay-2"></div>
        <div className="container">
          <div className="hero-content-2">
            <div className="hero-text-2">
              <h1>NeuraSense</h1>
              <p>AI-Driven Psychological Evaluation System</p>

              <button className="hero-cta-2" onClick={() => navigate("/login")}>
                Start Free Checkup
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="about-mind">
        <div className="container">
          <h2>
            AI-Powered Mental <br /> Wellness for Everyone
          </h2>
          <p>
            Private, intelligent, and psychology-informed support designed to help individuals
            understand emotions, assess mental well-being, and access guidance from anywhere.
          </p>
        </div>
      </section>

      <section className="full-video-section">
        <video autoPlay muted loop playsInline>
          <source src="/video3.mp4" type="video/mp4" />
        </video>
        <div className="video-overlay"></div>
      </section>

      <section className="about-mind">
        <div className="container">
          <h2>Intelligent Mental Health Screening</h2>
          <p>
            Receive confidential AI-assisted psychological evaluations inspired by clinical
            methodologies and modern mental wellness practices.
          </p>
        </div>
      </section>

      <div className="two-videos">
        <div className="video-half">
          <video autoPlay muted loop playsInline>
            <source src="/video2.mp4" type="video/mp4" />
          </video>
          <div className="video-overlay"></div>
        </div>
        <div className="video-half">
          <video autoPlay muted loop playsInline>
            <source src="/video.mp4" type="video/mp4" />
          </video>
          <div className="video-overlay"></div>
        </div>
      </div>

      <section className="about-mind">
        <div className="container">
          <h2>
            A Smarter Approach <br /> to Psychological Support
          </h2>
          <p>
            From AI-powered assessments to guided self-improvement programs, NeuraSense empowers
            individuals with accessible and confidential mental wellness tools.
          </p>
        </div>
      </section>

      <section className="nlp-scroll-section">
        <div className="section-header">
          <h2>
            <i className="fab fa-youtube"></i> NLP Sessions
          </h2>
        </div>

        <div className="scroll-container">
          <button className="scroll-btn" onClick={scrollLeft}>
            <i className="fas fa-chevron-left"></i>
          </button>
          <div className="cards-wrapper" ref={wrapperRef}>
            <div className="cards-track">
              {nlpCards.map((card) => {
                const youtubeMatch = card.url.match(
                  /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
                );
                const youtubeId = youtubeMatch ? youtubeMatch[1] : null;

                return (
                  <div
                    key={card.id}
                    className="nlp-card"
                    onClick={() => window.open(card.url, "_blank")}
                  >
                    {youtubeId && (
                      <div
                        id={`youtube-container-${card.id}`}
                        className="card-video"
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          borderRadius: "24px",
                          pointerEvents: "none",
                        }}
                      />
                    )}

                    <video
                      ref={(el) => {
                        if (el) fallbackVideoRefs.current.set(card.id, el);
                      }}
                      className="card-video"
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      style={{
                        display: "none",
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "24px",
                        pointerEvents: "none",
                      }}
                    >
                      <source src={card.previewVideo} type="video/mp4" />
                    </video>

                    <div className="card-content">
                      <div className="play-icon">
                        <i className="fas fa-play"></i>
                      </div>
                      <div className="tagline">{card.title}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <button className="scroll-btn" onClick={scrollRight}>
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="container">
          <div className="contact-header">
            <h2>Your Voice Matters</h2>
            <p>
              Your mental wellness journey matters. Send us a message and we'll respond promptly
            </p>
          </div>
          <div className="contact-form-wrapper">
            <form className="contact-form" onSubmit={handleFormSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <textarea
                  name="message"
                  rows={5}
                  placeholder="Your Message..."
                  value={formData.message}
                  onChange={handleFormChange}
                  required
                ></textarea>
              </div>
              <div className="terms-agreement">
                <p>
                  By contacting us, you agree to our
                  <a href="#"> Terms of Use</a> and
                  <a href="#"> Privacy Policy</a>. We respect your privacy and will never share your
                  information.
                </p>
              </div>
              <button type="submit" className="submit-btn">
                Send Message <i className="fas fa-paper-plane"></i>
              </button>
              {formSubmitted && (
                <div className="success-message">
                  <i className="fas fa-check-circle"></i> Thank you! Your message has been sent.
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-logo">
              <img src="/images/r-logo.png" alt="NeuraSense" />
            </div>
            <p className="footer-about">
              The mind is not a problem to hide — it is a potential to understand, heal, and unlock
            </p>
            <div className="footer-divider"></div>
            <p className="footer-copyright">
              &copy; {new Date().getFullYear()} NeuraSense. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
      {chatModalOpen && (
        <div className="chat-modal">
          <div className="chat-modal-content">
            <div className="chat-modal-header">
              <span>
                <i className="fas fa-robot"></i>
                NeuraSense AI · Psych checkup
              </span>
              <button className="close-chat" onClick={() => setChatModalOpen(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="chat-messages" ref={chatMessagesRef}>
              {messages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.isUser ? "user-message" : "bot-message"}`}>
                  {msg.text}
                </div>
              ))}
              {isTyping && (
                <div className="message bot-message typing-indicator">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              )}
            </div>
            <div className="chat-input-area">
              <input
                type="text"
                placeholder="Type your mood or thoughts..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button onClick={sendMessage}>
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {!chatModalOpen && (
        <button className="chat-fab" onClick={() => setChatModalOpen(true)}>
          <i className="fas fa-comment-medical"></i>
        </button>
      )}
    </div>
  );
}
