import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useChat } from "../context/ChatContext";
import { IoArrowBackCircle } from "react-icons/io5";
import { useToast } from "../context/ToastContext";

const GroupChatPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const { chats, updateChat } = useChat();
  const group = chats.find((c) => c.id === groupId && c.isGroup);

  const [groupName, setGroupName] = useState(group?.name || "");
  const [groupAvatar, setGroupAvatar] = useState(group?.avatarUrl || "");
  const [members, setMembers] = useState<string[]>(group?.members || []);
  const [newMember, setNewMember] = useState("");
  const toast = useToast();

  if (!group) {
    return (
      <div className="flex flex-col h-screen items-center justify-center text-gray-300">
        <p>Group not found.</p>
        <Link to="/" className="mt-2 text-blue-400 underline"> Go back </Link>
      </div>
    );
  }

  const handleAddMember = () => {
    if (!newMember.trim()) return;
    if (members.includes(newMember.trim())) {
      toast.show("Member already in group.", "error");
      return;
    }
    setMembers((prev) => [...prev, newMember.trim()]);
    setNewMember("");
  };

  const handleRemoveMember = (member: string) => {
    setMembers((prev) => prev.filter((m) => m !== member));
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await updateChat(group.id, { name: groupName, members, avatarUrl: groupAvatar });
      if (updated) {
        toast.show("Group saved.", "success");
      } else {
        toast.show("Failed to save group.", "error");
      }
    } catch (err) {
      toast.show("Failed to save group.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-300 text-white">
      <header className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
        <div className="font-semibold text-lg">Group Settings</div>
        <Link to="/" className="text-3xl text-blue-400 hover:underline"> <IoArrowBackCircle /> </Link>
      </header>

      <div className="max-w-xl mx-auto mt-6 bg-gray-800 p-6 rounded-xl shadow">
        <form onSubmit={handleSaveGroup} className="space-y-4">
          <div className="flex items-center gap-4">
            {groupAvatar ? (
              <img src={groupAvatar} alt="Group" className="w-16 h-16 rounded-full object-cover" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-2xl">{groupName[0] || group.name[0]}</div>
            )}
            <div className="flex-1">
              <label className="block text-sm">Group Name</label>
              <input className="w-full px-3 py-2 mt-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-sm mt-3">Group Avatar URL</label>
            <input className="w-full px-3 py-2 mt-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm" value={groupAvatar} onChange={(e) => setGroupAvatar(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm mt-3">Members</label>
            <div className="flex gap-2 mb-3">
              <input className="flex-1 px-3 py-2 mt-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm" value={newMember} placeholder="New member ID / name" onChange={(e) => setNewMember(e.target.value)} />
              <button type="button" onClick={handleAddMember} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-sm cursor-pointer">Add</button>
            </div>

            <ul className="space-y-2">
              {members.map((member) => (
                <li key={member} className="flex items-center justify-between bg-gray-700 px-3 py-2 rounded text-sm">
                  <span>{member}</span>
                  <button type="button" onClick={() => handleRemoveMember(member)} className="text-xs text-red-300 hover:text-red-400 cursor-pointer">Remove</button>
                </li>
              ))}
              {members.length === 0 && <li className="text-xs text-gray-400"> No members in this group. </li>}
            </ul>
          </div>

          <div className="flex justify-evenly">
            <button type="submit" className="py-2 px-2 rounded-xl bg-green-600 hover:bg-green-700 text-sm cursor-pointer">Save Group</button>
            <Link to="/" className="bg-gray-600 hover:bg-gray-700 text-white px-2 py-2 rounded-xl"> Cancel </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GroupChatPage;
