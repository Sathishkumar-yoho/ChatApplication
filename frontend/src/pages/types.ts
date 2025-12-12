export type UserStatus = "online" | "offline";

export interface User {
  id: string;
  email: string;
  username: string;
  status: UserStatus;
  avatarUrl?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  read: boolean;
}

export interface Chat {
  id: string;
  name: string;
  isGroup: boolean;
  lastMessage?: Message;
  members: string[];
  unreadCount: number;
  avatarUrl?: string;
}
