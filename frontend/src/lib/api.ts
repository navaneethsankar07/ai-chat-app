import type {
  Conversation,
  Message,
  PaginatedResponse,
  ChatRequest,
  ChatResponse,
} from "../types/chat";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, options);

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      typeof error?.detail === "string"
        ? error.detail
        : `Request failed (${response.status})`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function createConversation(title = "New chat") {
  return request<Conversation>("/conversations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });
}

export function getConversations(limit = 20, offset = 0) {
  return request<PaginatedResponse<Conversation>>(
    `/conversations?limit=${limit}&offset=${offset}`,
  );
}

export function getConversation(id: string) {
  return request<Conversation>(`/conversations/${id}`);
}

export function renameConversation(id: string, title: string) {
  return request<Conversation>(`/conversations/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });
}

export function deleteConversation(id: string) {
  return request<void>(`/conversations/${id}`, {
    method: "DELETE",
  });
}

export function getMessages(id: string, limit = 20, offset = 0) {
  return request<PaginatedResponse<Message>>(
    `/conversations/${id}/messages?limit=${limit}&offset=${offset}`,
  );
}

export function sendMessage(id: string, payload: ChatRequest) {
  return request<ChatResponse>(`/conversations/${id}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
