export type ChatSenderRole = "pilgrim" | "muthawwif";

export type ChatMessageKind =
  | "text"
  | "location"
  | "meeting_point"
  | "quick_reply";

export interface ChatLocationPayload {
  lat: number;
  lng: number;
  label?: string;
}

export interface ChatMessage {
  id: string;
  pilgrimId: string;
  senderRole: ChatSenderRole;
  senderName: string;
  text: string;
  kind: ChatMessageKind;
  location?: ChatLocationPayload;
  createdAt: string;
}

export interface ChatThreadSummary {
  pilgrimId: string;
  lastMessageAt: string;
  lastMessageText: string;
  lastSenderRole: ChatSenderRole;
  unreadByMuthawwif: number;
  unreadByPilgrim: number;
}
