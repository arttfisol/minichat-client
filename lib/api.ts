import {
  User,
  Conversation,
  Message,
  ApiResponse,
  PaginatedResponse,
  CreateUserRequest,
  CreateConversationRequest,
  SendMessageRequest,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4040';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  userId: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      userid: userId,
      ...options?.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new ApiError(
      data.status || response.status,
      data.message || 'An error occurred'
    );
  }

  return data;
}

export const api = {
  async createUser(userId: string, name: string): Promise<User> {
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, name } as CreateUserRequest),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new ApiError(
        data.status || response.status,
        data.message || 'Failed to create user'
      );
    }

    return data.data!;
  },

  async getUserInfo(userId: string): Promise<User> {
    const response = await fetchApi<ApiResponse<User>>(
      '/users/me',
      userId
    );
    return response.data!;
  },

  async createConversation(
    userId: string,
    participantId: string
  ): Promise<Conversation> {
    const response = await fetchApi<ApiResponse<Conversation>>(
      '/conversations',
      userId,
      {
        method: 'POST',
        body: JSON.stringify({ participantId } as CreateConversationRequest),
      }
    );
    return response.data!;
  },

  async getConversations(
    userId: string,
    limit: number = 10,
    skip: number = 0
  ): Promise<PaginatedResponse<Conversation>> {
    return fetchApi<PaginatedResponse<Conversation>>(
      `/conversations?limit=${limit}&skip=${skip}`,
      userId
    );
  },

  async getMessages(
    userId: string,
    conversationId: number,
    limit: number = 10,
    skip: number = 0
  ): Promise<PaginatedResponse<Message>> {
    return fetchApi<PaginatedResponse<Message>>(
      `/conversations/${conversationId}/messages?limit=${limit}&skip=${skip}`,
      userId
    );
  },

  async sendMessage(
    userId: string,
    conversationId: string,
    body: string
  ): Promise<Message> {
    const response = await fetchApi<ApiResponse<Message>>(
      '/messages',
      userId,
      {
        method: 'POST',
        body: JSON.stringify({ conversationId, body, type: 'text' } as SendMessageRequest),
      }
    );
    return response.data!;
  },

  async getUserById(userId: string, targetUserId: string): Promise<User> {
    const response = await fetchApi<ApiResponse<User>>(
      `/users/${targetUserId}`,
      userId
    );
    return response.data!;
  },
};

