const express = require("express");
const mongoose = require("mongoose");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const User = require("../models/User");
const auth = require("../utils/authMiddleware");

const router = express.Router();

async function resolveUserId(identifier) {
  if (typeof identifier === "string" && mongoose.Types.ObjectId.isValid(identifier)) {
    const u = await User.findById(identifier).select("_id");
    if (u) return u._id;
    return null;
  }

  if (typeof identifier === "string") {
    const byName = await User.findOne({ username: identifier }).select("_id");
    if (byName) return byName._id;
    const byEmail = await User.findOne({ email: identifier }).select("_id");
    if (byEmail) return byEmail._id;
  }

  return null;
}

router.get("/", auth, async (req, res) => {
  try {
    const chats = await Chat.find({ members: req.userId }).populate("members", "username avatarUrl");
    return res.json(chats);
  } catch (err) {
    console.error("GET /api/chats error:", err);
    return res.status(500).json({ message: "Failed to list chats" });
  }
});

router.get("/:id/messages", auth, async (req, res) => {
  try {
    const msgs = await Message.find({ chatId: req.params.id }).sort({ createdAt: 1 });
    return res.json(msgs);
  } catch (err) {
    console.error("GET /api/chats/:id/messages error:", err);
    return res.status(500).json({ message: "Failed to load messages" });
  }
});

router.post("/:id/messages", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (typeof text !== "string" || !text.trim()) return res.status(400).json({ message: "Text required" });

    const m = new Message({ chatId: req.params.id, senderId: req.userId, text: text.trim() });
    await m.save();
    return res.json(m);
  } catch (err) {
    console.error("POST /api/chats/:id/messages error:", err);
    return res.status(500).json({ message: "Failed to send message" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { name, members = [], isGroup = false, avatarUrl = "" } = req.body || {};

    if (!isGroup && (!Array.isArray(members) || members.length === 0)) {
      return res.status(400).json({ message: "Private chat requires at least one other member" });
    }

    const resolved = new Set();
    resolved.add(String(req.userId));

    if (Array.isArray(members)) {
      for (const ident of members) {
        if (!ident) continue;
        const id = await resolveUserId(ident);
        if (id) resolved.add(String(id));
        else {
          return res.status(400).json({ message: `Cannot resolve member identifier: ${ident}` });
        }
      }
    }

    const chatDoc = new Chat({
      name: name ? String(name) : isGroup ? "New Group" : "Chat",
      isGroup: !!isGroup,
      avatarUrl: avatarUrl || "",
      members: Array.from(resolved),
    });

    await chatDoc.save();
    const populated = await chatDoc.populate("members", "username avatarUrl");
    return res.status(201).json(populated);
  } catch (err) {
    console.error("POST /api/chats error:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: "Validation failed", details: err.message });
    }
    return res.status(500).json({ message: "Failed to create chat" });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const { name, avatarUrl, members } = req.body || {};
    const chat = await Chat.findById(req.params.id);
    if (!chat) return res.status(404).json({ message: "Chat not found" });

    if (!chat.members.map(String).includes(String(req.userId))) {
      return res.status(403).json({ message: "You are not a member of this chat" });
    }

    if (name !== undefined) chat.name = String(name);
    if (avatarUrl !== undefined) chat.avatarUrl = String(avatarUrl);

    if (Array.isArray(members)) {
      const newSet = new Set([String(req.userId)]);
      for (const ident of members) {
        const id = await resolveUserId(ident);
        if (!id) return res.status(400).json({ message: `Cannot resolve member identifier: ${ident}` });
        newSet.add(String(id));
      }
      chat.members = Array.from(newSet);
    }

    await chat.save();
    const populated = await chat.populate("members", "username avatarUrl");
    return res.json(populated);
  } catch (err) {
    console.error("PUT /api/chats/:id error:", err);
    return res.status(500).json({ message: "Failed to update chat" });
  }
});

router.get('/', (req, res) => {
  return res.json({ ok: true, message: 'chats root' });
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);

    if (!chat) return res.status(404).json({ message: "Chat not found" });

    if (!chat.members.map(String).includes(String(req.userId))) {
      return res.status(403).json({ message: "Not allowed to delete this chat" });
    }

    await Chat.findByIdAndDelete(req.params.id);

    await Message.deleteMany({ chatId: req.params.id });

    return res.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/chats/:id error", err);
    return res.status(500).json({ message: "Failed to delete chat" });
  }
});


module.exports = router;
