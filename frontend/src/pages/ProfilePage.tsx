import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import type { UserStatus } from "../pages/types";
import { IoArrowBackCircle } from "react-icons/io5";
import { useToast } from "../context/ToastContext";

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [username, setUsername] = useState(user?.username || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [status, setStatus] = useState<UserStatus>(user?.status || "online");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await updateProfile({ username, avatarUrl, status });
      toast.show("Profile updated successfully", "success");
      setTimeout(() => {
        navigate("/");
      }, 700);
    } catch (err: any) {
      toast.show(err.message || "Failed to update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-300 text-white">
      <header className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
        <div className="font-semibold text-lg">Profile</div>
        <Link to="/" className="text-3xl text-blue-400 hover:underline">
          <IoArrowBackCircle />
        </Link>
      </header>

      <div className="max-w-md mx-auto mt-6 bg-gray-800 p-6 rounded-xl shadow">
        <div className="flex flex-col items-center mb-6">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center text-3xl">
              {username[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <div className="mt-2 text-sm text-gray-400">
            Status: <span className={status === "online" ? "text-green-400" : "text-gray-400"}>{status}</span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-lg">Username</label>
            <input
              className="w-full px-3 py-2 mt-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-lg">Avatar URL</label>
            <input
              className="w-full px-3 py-2 mt-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="text-lg">Status</label>
            <select
              className="w-full px-3 py-2 mt-2 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:ring text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as UserStatus)}
            >
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>

          <div className="flex justify-evenly mt-5">
            <button
              type="submit"
              className="py-2 px-2 rounded-xl bg-green-600 hover:bg-green-700 text-sm cursor-pointer"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <Link to="/" className="bg-gray-600 hover:bg-gray-700 text-white px-2 py-2 rounded-xl">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
