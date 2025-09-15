export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
}

export interface ChatMessage {
  id?: number;
  role: MessageRole;
  content: string;
  isError?: boolean;
}