import React, { useMemo, useState } from "react";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import CreateChatModal from "../components/CreateChatModal";

const formatTime = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const HomePage: React.FC = () => {
  const { chats, setActiveChat } = useChat();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { deleteChat } = useChat();

  const [createOpen, setCreateOpen] = useState(false);

  const filteredChats = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((c) => (c?.name ?? "").toLowerCase().includes(q));
  }, [chats, search]);

  const handleOpenChat = (id: string) => {
    setActiveChat(id);
    navigate(`/chat/${id}`);
  };


  const handleDeleteChat = async (id: string) => {
    if (!confirm("Delete this chat?")) return;

    try {
      await deleteChat(id);
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-4 py-3 bg-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full overflow-hidden">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="User avatar" className="w-9 h-9 object-cover rounded-full" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white">
                {user?.username?.[0]?.toUpperCase() ?? "?"}
              </div>
            )}
          </div>          <div>
            <div className="font-semibold text-white">{user?.username ?? "Unknown"}</div>
            <div className="text-xs text-green-400">Online</div>
          </div>
        </div>
        <div className="flex gap-2 text-md">
          <Link to="/profile" className="px-3 py-1 rounded font-semibold bg-blue-700 text-white hover:bg-blue-600">
            Profile
          </Link>
          <button className="px-3 py-1 rounded font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer" onClick={() => logout()}>
            Logout
          </button>
        </div>
      </header>

      <div className="p-3 border">
        <div className="flex gap-2">
          <input placeholder="Search chats here..." className="flex-1 px-3 py-2 rounded border" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search chats" />
          <button className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-md cursor-pointer" onClick={() => setCreateOpen(true)}>
            New
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredChats.length === 0 && <div className="p-4 text-center text-gray-400 text-md">No chats found.</div>}
        <ul>
          {filteredChats.map((chat) => {
            const lastText = chat?.lastMessage?.text ?? "No messages yet";
            const lastTime = formatTime(chat?.lastMessage?.createdAt);
            return (
              <li key={chat.id} className="flex items-center gap-3 px-4 py-3 border-b hover:bg-gray-500 cursor-pointer" onClick={() => (chat.isGroup ? navigate(`/group/${chat.id}`) : handleOpenChat(chat.id))}>
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-lg text-white">{(chat.name && chat.name[0]) ?? "?"}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <div className="font-medium truncate">{chat.name ?? "Unnamed chat"}</div>
                    {chat.unreadCount && chat.unreadCount > 0 && <span className="ml-2 text-xs bg-blue-600 px-2 py-0.5 rounded-full">{chat.unreadCount}</span>}
                  </div>
                  <div className="text-xs text-gray-600 truncate">{lastText}</div>
                </div>
                <div className="text-sm text-gray-500">{lastTime}</div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteChat(chat.id);
                  }}
                >
                  <img src="src/assets/delete.png" className="w-5 h-5" />
                </button>              
                </li>
            );
          })}
        </ul>
      </div>

      <CreateChatModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(id) => {
          setCreateOpen(false);
          handleOpenChat(id);
        }}
      />
    </div>
  );
};

export default HomePage;
