import React, { useState } from "react";
import { useChat } from "../context/ChatContext";
import { useToast } from "../context/ToastContext";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (chatId: string) => void;
};

const CreateChatModal: React.FC<Props> = ({ open, onClose, onCreated }) => {
  const { createChat } = useChat();
  const toast = useToast();

  const [mode, setMode] = useState<"private" | "group">("private");
  const [name, setName] = useState("");
  const [memberInput, setMemberInput] = useState(""); 
  const [members, setMembers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const addMembersFromInput = () => {
    const list = memberInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const uniq = Array.from(new Set([...members, ...list]));
    setMembers(uniq);
    setMemberInput("");
  };

  const removeMember = (m: string) => setMembers((prev) => prev.filter((x) => x !== m));

  const handleCreate = async () => {
    if (mode === "group" && !name.trim()) {
      toast.show("Please enter a group name.", "error");
      return;
    }
    if (mode === "private" && members.length === 0) {
      toast.show("Add at least one other user id for a private chat.", "error");
      return;
    }

    setLoading(true);
    try {
      const chat = await createChat(mode === "group" ? name || `Group ${Date.now()}` : "Chat", members, mode === "group");
      if (chat) {
        toast.show(`${mode === "group" ? "Group" : "Chat"} created`, "success");
        onCreated?.(chat.id);
        onClose();
      } else {
        toast.show("Failed to create chat", "error");
      }
    } catch (err) {
      console.error(err);
      toast.show("Failed to create chat", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Create {mode === "group" ? "Group" : "Private Chat"}</h3>
          <button className="text-gray-600" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="mb-3">
          <label className="text-sm mb-1 block">Mode</label>
          <div className="flex gap-2">
            <button
              onClick={() => setMode("private")}
              className={`px-3 py-1 rounded ${mode === "private" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            >
              Private
            </button>
            <button
              onClick={() => setMode("group")}
              className={`px-3 py-1 rounded ${mode === "group" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            >
              Group
            </button>
          </div>
        </div>

        {mode === "group" && (
          <div className="mb-3">
            <label className="text-sm mb-1 block">Group name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded" placeholder="My Team" />
          </div>
        )}

        <div className="mb-3">
          <label className="text-sm mb-1 block">Add members</label>
          <div className="flex gap-2">
            <input
              value={memberInput}
              onChange={(e) => setMemberInput(e.target.value)}
              placeholder="type id(s) or username(s), comma separated"
              className="flex-1 px-3 py-2 border rounded"
            />
            <button onClick={addMembersFromInput} className="px-3 py-2 bg-blue-600 text-white rounded">Add</button>
          </div>
          {members.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {members.map((m) => (
                <div key={m} className="bg-gray-100 px-2 py-1 rounded flex items-center gap-2 text-sm">
                  <span>{m}</span>
                  <button className="text-red-500" onClick={() => removeMember(m)} aria-label={`Remove ${m}`}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-3 py-2 rounded border">Cancel</button>
          <button onClick={handleCreate} disabled={loading} className="px-3 py-2 rounded bg-green-600 text-white">
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateChatModal;
