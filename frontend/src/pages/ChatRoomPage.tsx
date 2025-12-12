import React, { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import { TfiCommentsSmiley } from "react-icons/tfi";
import { CgAttachment } from "react-icons/cg";
import { IoArrowBackCircle } from "react-icons/io5";
import EmojiPicker from "emoji-picker-react";


const ChatRoomPage: React.FC = () => {
  const { chatId: paramChatId } = useParams<{ chatId?: string }>();
  const chatId = paramChatId ?? null;
  const { chats, messages, sendMessage, isTyping, startTyping, stopTyping, setActiveChat } = useChat();
  const { user } = useAuth();

  const [input, setInput] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const chat = chatId ? chats.find((c) => c.id === chatId) : undefined;

  useEffect(() => {
    if (chatId) setActiveChat(chatId);
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatId]);

  if (!chatId || !chat) {
    return (
      <div className="flex flex-col h-screen items-center justify-center text-gray-300">
        <p>No chat found.</p>
        <Link to="/" className="mt-2 text-blue-800 underline">Go back</Link>
      </div>
    );
  }

  const chatMessages = messages.filter((m) => m.chatId === chatId);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    await sendMessage(chatId, input);
    setInput("");
    stopTyping();
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    if (value.trim()) startTyping();
    else stopTyping();
  };

  const handleLoadMore = () => {
    setLoadingMore(true);
    setTimeout(() => setLoadingMore(false), 700);
  };

  const handleFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const text = `[file] ${file.name}`;
    await sendMessage(chatId, text);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-300">
      <header className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center">{chat.name[0]}</div>
          <div>
            <div className="font-semibold text-white">{chat.name}</div>
            <div className="text-xs text-green-400">{isTyping ? "Typing..." : "Online"}</div>
          </div>
        </div>
        <Link to="/" className="text-3xl mr-5 text-blue-400 hover:underline">
          <IoArrowBackCircle />
        </Link>
      </header>

      <div className="flex-1 flex flex-col-reverse overflow-y-auto px-4 py-3 bg-gray-300">
        <div ref={bottomRef} />
        <div className="flex flex-col gap-2 mt-3">
          {chatMessages.slice().reverse().map((m) => {
            const isMine = m.senderId === user?.id;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs md:max-w-md px-3 py-2 rounded-lg text-sm ${isMine ? "bg-blue-600 text-white rounded-br-none" : "bg-gray-800 text-gray-100 rounded-bl-none"
                    }`}
                >
                  <div>{m.text}</div>
                  <div className="mt-1 text-[10px] opacity-70 flex justify-between gap-2">
                    <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    {isMine && <span>{m.read ? "Read" : "Sent"}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleLoadMore}
          disabled={loadingMore}
          className="self-center mt-2 mb-3 text-xs text-gray-600 hover:text-gray-200"
        >
          {loadingMore ? "Loading..." : "Load older messages"}
        </button>
      </div>

      {isTyping && <div className="px-4 p-1 text-xs text-gray-400">User is typing...</div>}

      <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-t border-gray-700">
        <div className="relative">
          <button
            type="button"
            className="text-xl px-2 text-amber-300"
            onClick={() => setShowEmoji((v) => !v)}
            aria-label="Toggle emoji picker"
          >
            <TfiCommentsSmiley />
          </button>
          {showEmoji && (
            <div className="absolute bottom-12 left-0 z-50">
              <EmojiPicker
                onEmojiClick={(e) => {
                  handleInputChange(input + e.emoji);
                  setShowEmoji(false);
                }}
              />
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            className="text-xl px-2 text-white"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach file"
          >
            <CgAttachment />
          </button>
          <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files)} />
        </div>

        <input
          className="flex-1 px-3 py-2 rounded text-white bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
        />
        <button type="submit" className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-sm cursor-pointer">
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatRoomPage;
