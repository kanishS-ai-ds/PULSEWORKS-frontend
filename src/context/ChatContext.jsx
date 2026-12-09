import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const ChatContext = createContext(null);

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createMessage(role, content) {
  return { id: createId(), role, content, createdAt: new Date().toISOString() };
}

export function ChatProvider({ children }) {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const currentChat = chats.find((chat) => chat.id === currentChatId) ?? null;

  const startNewChat = useCallback(() => {
    setCurrentChatId(null);
    setError("");
  }, []);

  const selectChat = useCallback((chatId) => {
    setCurrentChatId(chatId);
    setError("");
  }, []);

  const clearError = useCallback(() => setError(""), []);

  const sendMessage = useCallback(async (content) => {
    const message = content.trim();
    if (!message || isSending) return;
    if (message.length > 4000) {
      setError("Messages must be 4,000 characters or fewer.");
      return;
    }

    const chat = chats.find((item) => item.id === currentChatId);
    const chatId = chat?.id ?? createId();
    const previousMessages = chat?.messages ?? [];
    const userMessage = createMessage("user", message);
    const updatedChat = {
      id: chatId,
      title: chat?.title ?? message.slice(0, 42),
      messages: [...previousMessages, userMessage],
      updatedAt: new Date().toISOString(),
    };

    setChats((items) => chat
      ? items.map((item) => item.id === chatId ? updatedChat : item)
      : [updatedChat, ...items]);
    setCurrentChatId(chatId);
    setError("");
    setIsSending(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: previousMessages
            .filter((item, index, items) => item.role === "user"
              ? items[index + 1]?.role === "assistant"
              : items[index - 1]?.role === "user")
            .slice(-20)
            .map(({ role, content: text }) => ({
            role: role === "assistant" ? "assistant" : "user",
            content: text,
          })),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message ?? `The assistant could not respond (${response.status}).`);
      }
      if (typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error("The assistant returned an empty response. Please try again.");
      }

      const assistantMessage = createMessage("assistant", result.reply.trim());
      setChats((items) => items.map((item) => item.id === chatId
        ? { ...item, messages: [...item.messages, assistantMessage], updatedAt: new Date().toISOString() }
        : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.");
    } finally {
      setIsSending(false);
    }
  }, [chats, currentChatId, isSending]);

  const value = useMemo(() => ({
    chats,
    currentChatId,
    currentChat,
    isSending,
    error,
    sendMessage,
    startNewChat,
    selectChat,
    clearError,
  }), [chats, currentChatId, currentChat, isSending, error, sendMessage, startNewChat, selectChat, clearError]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within a ChatProvider");
  return context;
}
