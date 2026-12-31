export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface StructuredAnswer {
  answer: string;
  summary: string;
  follow_up_questions: string[];
}

export interface Message {
  id: number;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  model_name: string | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  total_tokens: number | null;
  structured_data: StructuredAnswer | null;
}

export interface ChatRequest {
  message: string;
  system_prompt?: string;
  temperature: number;
  top_p: number;
  max_tokens: number;
  structured: boolean;
}

export interface ChatResponse {
  user_message: Message;
  assistant_message: Message;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
