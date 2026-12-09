import React, { useState } from "react";
import {
  ChevronDown,
  CircleAlert,
  Code2,
  Lightbulb,
  Menu,
  MessageSquarePlus,
  Moon,
  PanelLeftClose,
  PenLine,
  Send,
  Sparkles,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useChat } from "./context/ChatContext.jsx";
import { useTheme } from "./context/ThemeContext.jsx";
import { Button } from "./components/ui/button.jsx";

const suggestions = [
  { icon: Lightbulb, label: "Explain a concept", prompt: "Explain a difficult concept in simple terms." },
  { icon: Code2, label: "Help with code", prompt: "Help me understand and improve this code:" },
  { icon: PenLine, label: "Write something", prompt: "Help me write a clear, engaging introduction about" },
  { icon: Sparkles, label: "Brainstorm ideas", prompt: "Give me some creative ideas for" },
];

function formatTime(date) {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
}

function App() {
  const { chats, currentChatId, currentChat, isSending, error, sendMessage, startNewChat, selectChat, clearError } = useChat();
  const { theme, toggleTheme } = useTheme();
  const [draft, setDraft] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.matchMedia("(min-width: 701px)").matches);

  async function submitMessage(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || isSending) return;
    setDraft("");
    await sendMessage(message);
  }

  function chooseSuggestion(prompt) {
    setDraft(prompt);
    document.querySelector("#message-input")?.focus();
  }

  return (
    <div className={`app-shell ${theme}`}>
      {isSidebarOpen && (
        <button
          className="mobile-backdrop"
          type="button"
          aria-label="Close conversation menu"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <aside className={`sidebar ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="sidebar-top">
          <a className="brand" href="/" aria-label="Pulse AI home" onClick={(event) => event.preventDefault()}>
            <span className="brand-icon"><Sparkles size={18} strokeWidth={2.2} /></span>
            <span>pulse<span className="brand-accent">.ai</span></span>
          </a>
          <Button
            variant="ghost"
            size="icon"
            className="sidebar-close"
            aria-label="Close sidebar"
            onClick={() => setIsSidebarOpen(false)}
          >
            <PanelLeftClose size={18} />
          </Button>
        </div>

        <Button
          className="new-chat-button"
          onClick={() => {
            startNewChat();
            setIsSidebarOpen(false);
          }}
          disabled={isSending}
        >
          <MessageSquarePlus size={17} />
          <span>New chat</span>
          <span className="new-chat-shortcut">⌘ K</span>
        </Button>

        <div className="history-section">
          <p className="history-heading">Your conversations</p>
          {chats.length === 0 ? (
            <p className="history-empty">Your recent chats will appear here.</p>
          ) : (
            <nav className="conversation-list" aria-label="Recent conversations">
              {chats.map((chat) => (
                <button
                  type="button"
                  key={chat.id}
                  className={`conversation-link ${chat.id === currentChatId ? "conversation-active" : ""}`}
                  onClick={() => {
                    selectChat(chat.id);
                    setIsSidebarOpen(false);
                  }}
                  title={chat.title}
                >
                  <span className="conversation-dot" aria-hidden="true" />
                  <span>{chat.title}</span>
                </button>
              ))}
            </nav>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="model-card">
            <span className="model-icon"><Sparkles size={14} /></span>
            <span className="model-copy">
              <span>Powered by Gemini</span>
              <span>Fast, helpful, thoughtful</span>
            </span>
            <ChevronDown size={15} className="model-chevron" />
          </div>
          <button className="profile-button" type="button" onClick={toggleTheme}>
            <span className="profile-avatar"><UserRound size={17} /></span>
            <span className="profile-name">Your workspace</span>
            <span className="theme-toggle-icon" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </span>
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-leading">
            <Button
              variant="ghost"
              size="icon"
              className="menu-toggle"
              aria-label={isSidebarOpen ? "Hide sidebar" : "Show sidebar"}
              onClick={() => setIsSidebarOpen((open) => !open)}
            >
              <Menu size={19} />
            </Button>
            <div className="mobile-brand"><span className="brand-icon"><Sparkles size={16} /></span> pulse<span className="brand-accent">.ai</span></div>
            <span className="model-selector">Gemini <ChevronDown size={14} /></span>
          </div>
          <div className="topbar-actions">
            <span className="status-indicator"><span /> Online</span>
            <Button
              variant="ghost"
              size="icon"
              className="mobile-theme-toggle"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
          </div>
        </header>

        <section className="conversation-area" aria-label="Chat conversation">
          {currentChat?.messages.length ? (
            <div className="message-list" aria-live="polite">
              {currentChat.messages.map((message) => (
                <article className={`message-row ${message.role === "user" ? "user-row" : "assistant-row"}`} key={message.id}>
                  <div className={`message-avatar ${message.role === "user" ? "user-avatar" : "assistant-avatar"}`}>
                    {message.role === "user" ? <UserRound size={17} /> : <Sparkles size={16} />}
                  </div>
                  <div className="message-content">
                    <div className="message-meta">
                      <span>{message.role === "user" ? "You" : "Pulse"}</span>
                      <time>{formatTime(new Date(message.createdAt))}</time>
                    </div>
                    <p className="message-text">{message.content}</p>
                  </div>
                </article>
              ))}
              {isSending && (
                <article className="message-row assistant-row" role="status" aria-label="Pulse is responding">
                  <div className="message-avatar assistant-avatar"><Sparkles size={16} /></div>
                  <div className="message-content">
                    <div className="message-meta"><span>Pulse</span></div>
                    <div className="typing-indicator"><span /><span /><span /></div>
                  </div>
                </article>
              )}
            </div>
          ) : (
            <div className="welcome-screen">
              <div className="welcome-mark"><Sparkles size={25} /></div>
              <p className="welcome-eyebrow">YOUR AI, IN YOUR CORNER</p>
              <h1>What’s on your mind?</h1>
              <p className="welcome-description">A fresh perspective is just a message away.</p>
              <div className="suggestion-grid">
                {suggestions.map(({ icon: Icon, label, prompt }) => (
                  <button className="suggestion-card" type="button" key={label} onClick={() => chooseSuggestion(prompt)}>
                    <span className="suggestion-icon"><Icon size={17} /></span>
                    <span>{label}</span>
                    <span className="suggestion-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <div className="composer-wrap">
          <div className="composer-column">
            {error && (
              <div className="error-banner" role="alert">
                <CircleAlert size={16} />
                <span>{error}</span>
                <button type="button" aria-label="Dismiss error" onClick={clearError}><X size={15} /></button>
              </div>
            )}
            <form className="composer" onSubmit={submitMessage}>
              <textarea
                id="message-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="Message Pulse…"
                aria-label="Message Pulse"
                maxLength={4000}
                rows={1}
                disabled={isSending}
              />
              <div className="composer-footer">
                <span className="composer-hint">Ask anything — Pulse is here to help.</span>
                <div className="composer-actions">
                  <span className="character-count">{draft.length > 3500 ? `${draft.length}/4000` : ""}</span>
                  <Button
                    className="send-button"
                    size="icon"
                    type="submit"
                    disabled={!draft.trim() || isSending}
                    aria-label="Send message"
                  >
                    {isSending ? <span className="send-spinner" /> : <Send size={17} />}
                  </Button>
                </div>
              </div>
            </form>
            <p className="disclaimer">Pulse can make mistakes. Check important information.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
