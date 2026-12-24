export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface MessageListResult {
  messages: ContactMessage[];
  error?: string;
}

export interface MessageActionResult {
  ok: boolean;
  message?: ContactMessage;
  error?: string;
}
