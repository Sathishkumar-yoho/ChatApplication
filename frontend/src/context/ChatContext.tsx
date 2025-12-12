import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import API from "../api/axios";

export type Chat = {
  id: string;
  name: string;
  isGroup: boolean;
  members: string[]; 
  unreadCount?: number;
  avatarUrl?: string;
  lastMessage?: Message;
};

export type Message = {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  read?: boolean;
};

type ChatCtx = {
  chats: Chat[];
  messages: Message[];
  activeChatId: string | null;
  setActiveChat: (id: string) => void;
  sendMessage: (chatId: string, text: string) => Promise<void>;
  fetchChats: () => Promise<void>;
  fetchMessages: (chatId: string) => Promise<void>;
  createChat: (name: string, memberIds?: string[], isGroup?: boolean, avatarUrl?: string) => Promise<Chat | null>;
  updateChat: (chatId: string, updates: { name?: string; members?: string[]; avatarUrl?: string }) => Promise<Chat | null>;
  isTyping: boolean;
  startTyping: () => void;
  stopTyping: () => void;
  deleteChat;
};

const ChatContext = createContext<ChatCtx | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  const mapChat = (c: any): Chat => ({
    id: c._id ?? c.id,
    name: c.name,
    isGroup: !!c.isGroup,
    members: (c.members || []).map((m: any) => (typeof m === "string" ? m : m._id ?? m.id)),
    unreadCount: c.unreadCount ?? 0,
    avatarUrl: c.avatarUrl ?? "",
    lastMessage: c.lastMessage ? mapMessage(c.lastMessage) : undefined,
  });

  const mapMessage = (m: any): Message => ({
    id: m._id ?? m.id,
    chatId: m.chatId ?? (m.chat && (m.chat._id ?? m.chat.id)) ?? "",
    senderId: m.senderId ?? (m.sender && (m.sender._id ?? m.sender.id)) ?? "",
    text: m.text ?? "",
    createdAt: m.createdAt ?? new Date().toISOString(),
    read: m.read ?? false,
  });

  const fetchChats = async () => {
    if (!token) return;
    try {
      const res = await API.get("/chats");
      setChats(Array.isArray(res.data) ? res.data.map(mapChat) : []);
    } catch (err) {
      console.error("fetchChats", err);
      setChats([]);
    }
  };

  const fetchMessages = async (chatId: string) => {
    if (!token) return;
    try {
      const res = await API.get(`/chats/${chatId}/messages`);
      setMessages(Array.isArray(res.data) ? res.data.map(mapMessage) : []);
    } catch (err) {
      console.error("fetchMessages", err);
      setMessages([]);
    }
  };

  useEffect(() => {
    if (token) fetchChats();
    else {
      setChats([]);
      setMessages([]);
      setActiveChatId(null);
    }
  }, [token]);

  const setActiveChat = (id: string) => {
    setActiveChatId(id);
    fetchMessages(id).catch(() => {});
  };

  const createChat = async (name: string, memberIds: string[] = [], isGroup = false, avatarUrl?: string) => {
    if (!token) return null;
    try {
      const res = await API.post("/chats", { name, members: memberIds, isGroup, avatarUrl });
      const newChat = mapChat(res.data);
      setChats((prev) => [newChat, ...prev]);
      return newChat;
    } catch (err) {
      console.error("createChat error", err);
      return null;
    }
  };

  const updateChat = async (chatId: string, updates: { name?: string; members?: string[]; avatarUrl?: string }) => {
    if (!token) return null;
    try {
      const res = await API.put(`/chats/${chatId}`, updates);
      const updated = mapChat(res.data);
      setChats((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      return updated;
    } catch (err) {
      console.error("updateChat error", err);
      return null;
    }
  };

  const sendMessage = async (chatId: string, text: string) => {
    if (!token || !text.trim() || !user) return;
    try {
      const res = await API.post(`/chats/${chatId}/messages`, { text });
      const m = mapMessage(res.data);
      setMessages((prev) => [...prev, m]);
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, lastMessage: m, unreadCount: 0 } : c)));
    } catch (err) {
      console.error("sendMessage error", err);
      const optimistic = {
        id: `temp-${Date.now()}`,
        chatId,
        senderId: user.id,
        text: text.trim(),
        createdAt: new Date().toISOString(),
        read: false,
      } as Message;
      setMessages((prev) => [...prev, optimistic]);
    }
  };

  const startTyping = () => setIsTyping(true);
  const stopTyping = () => setIsTyping(false);

  const deleteChat = async (chatId: string) => {
  try {
    await API.delete(`/chats/${chatId}`);

    setChats((prev) => prev.filter((c) => c.id !== chatId));
  } catch (err) {
    console.error("deleteChat error", err);
    throw err;
  }
};

  return (
    <ChatContext.Provider
      value={{
        chats,
        messages,
        activeChatId,
        setActiveChat,
        sendMessage,
        fetchChats,
        fetchMessages,
        createChat,
        updateChat,
        isTyping,
        startTyping,
        stopTyping,
        deleteChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
};
