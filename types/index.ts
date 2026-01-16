export interface User {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: number;
  participants: string[];
  participantKey: string;
  lastDesc: string | null;
  users: User[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  desc: string;
  type: string;
  conversationId: string;
  senderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  total: number;
  limit: number;
  skip: number;
  data: T[];
}

export interface CreateUserRequest {
  userId: string;
  name: string;
}

export interface CreateConversationRequest {
  participantId: string;
}

export interface SendMessageRequest {
  conversationId: string;
  body: string;
  type: string;
}

export interface SocketMessage {
  _id: string;
  type: 'text' | 'image' | 'audio' | 'video';
  desc: string | null;
  media: { base64: string; mimeType: string } | null;
  conversationId: number;
  senderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationWithUser extends Conversation {
  otherParticipantName?: string;
}

