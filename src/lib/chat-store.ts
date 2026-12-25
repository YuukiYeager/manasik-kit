import type {
  ChatMessage,
  ChatSenderRole,
  ChatThreadSummary,
} from "@/types/chat";

const THREADS_KEY = "manasik_kit:chat:threads";
const MAX_MESSAGES_PER_THREAD = 100;

function msgsKey(pilgrimId: string): string {
  return `manasik_kit:chat:msgs:${pilgrimId}`;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

async function redisCommand<T = unknown>(
  args: (string | number)[]
): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const response = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Redis REST error: ${response.status}`);
  }
  const data = (await response.json()) as { result: T };
  return data.result;
}

declare global {
  // eslint-disable-next-line no-var
  var __manasikChatMsgs: Map<string, ChatMessage[]> | undefined;
  // eslint-disable-next-line no-var
  var __manasikChatThreads: Map<string, ChatThreadSummary> | undefined;
}

function getMemoryMsgs(): Map<string, ChatMessage[]> {
  if (!globalThis.__manasikChatMsgs) {
    globalThis.__manasikChatMsgs = new Map<string, ChatMessage[]>();
  }
  return globalThis.__manasikChatMsgs;
}

function getMemoryThreads(): Map<string, ChatThreadSummary> {
  if (!globalThis.__manasikChatThreads) {
    globalThis.__manasikChatThreads = new Map<string, ChatThreadSummary>();
  }
  return globalThis.__manasikChatThreads;
}

export async function listMessages(
  pilgrimId: string,
  since?: string
): Promise<ChatMessage[]> {
  const cfg = getRedisConfig();
  let messages: ChatMessage[] = [];

  if (cfg) {
    const rawList = await redisCommand<string[] | null>([
      "LRANGE",
      msgsKey(pilgrimId),
      0,
      -1,
    ]);
    if (Array.isArray(rawList)) {
      messages = rawList
        .map((item) => {
          try {
            return JSON.parse(item) as ChatMessage;
          } catch {
            return null;
          }
        })
        .filter((x): x is ChatMessage => x !== null);
    }
  } else {
    messages = [...(getMemoryMsgs().get(pilgrimId) ?? [])];
  }

  if (since) {
    const sinceMs = Date.parse(since);
    if (Number.isFinite(sinceMs)) {
      messages = messages.filter((m) => Date.parse(m.createdAt) > sinceMs);
    }
  }

  return messages;
}

export async function getThreadSummary(
  pilgrimId: string
): Promise<ChatThreadSummary | null> {
  const cfg = getRedisConfig();
  if (cfg) {
    const raw = await redisCommand<string | null>([
      "HGET",
      THREADS_KEY,
      pilgrimId,
    ]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ChatThreadSummary;
    } catch {
      return null;
    }
  }
  return getMemoryThreads().get(pilgrimId) ?? null;
}

export async function listThreadSummaries(): Promise<ChatThreadSummary[]> {
  const cfg = getRedisConfig();
  let threads: ChatThreadSummary[] = [];

  if (cfg) {
    const rawMap = await redisCommand<Record<string, string> | string[] | null>([
      "HGETALL",
      THREADS_KEY,
    ]);
    if (rawMap && typeof rawMap === "object" && !Array.isArray(rawMap)) {
      threads = Object.values(rawMap)
        .map((v) => {
          try {
            return JSON.parse(v) as ChatThreadSummary;
          } catch {
            return null;
          }
        })
        .filter((x): x is ChatThreadSummary => x !== null);
    } else if (Array.isArray(rawMap)) {
      for (let i = 1; i < rawMap.length; i += 2) {
        try {
          threads.push(JSON.parse(String(rawMap[i])) as ChatThreadSummary);
        } catch {
          // ignore invalid JSON
        }
      }
    }
  } else {
    threads = Array.from(getMemoryThreads().values());
  }

  return threads.sort((a, b) => {
    const aUnread = a.unreadByMuthawwif > 0 ? 1 : 0;
    const bUnread = b.unreadByMuthawwif > 0 ? 1 : 0;
    if (aUnread !== bUnread) return bUnread - aUnread;
    return (
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );
  });
}

export async function appendMessage(
  input: Omit<ChatMessage, "id" | "createdAt">
): Promise<{ message: ChatMessage; summary: ChatThreadSummary }> {
  const createdAt = new Date().toISOString();
  const message: ChatMessage = {
    ...input,
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt,
  };

  const cfg = getRedisConfig();
  const existingSummary = await getThreadSummary(input.pilgrimId);

  const summary: ChatThreadSummary = {
    pilgrimId: input.pilgrimId,
    lastMessageAt: createdAt,
    lastMessageText: input.text.slice(0, 120),
    lastSenderRole: input.senderRole,
    unreadByMuthawwif:
      (existingSummary?.unreadByMuthawwif ?? 0) +
      (input.senderRole === "pilgrim" ? 1 : 0),
    unreadByPilgrim:
      (existingSummary?.unreadByPilgrim ?? 0) +
      (input.senderRole === "muthawwif" ? 1 : 0),
  };

  if (cfg) {
    const key = msgsKey(input.pilgrimId);
    await redisCommand(["RPUSH", key, JSON.stringify(message)]);
    await redisCommand(["LTRIM", key, -MAX_MESSAGES_PER_THREAD, -1]);
    await redisCommand([
      "HSET",
      THREADS_KEY,
      input.pilgrimId,
      JSON.stringify(summary),
    ]);
  } else {
    const msgsMap = getMemoryMsgs();
    const list = [...(msgsMap.get(input.pilgrimId) ?? []), message].slice(
      -MAX_MESSAGES_PER_THREAD
    );
    msgsMap.set(input.pilgrimId, list);
    getMemoryThreads().set(input.pilgrimId, summary);
  }

  return { message, summary };
}

export async function markThreadRead(
  pilgrimId: string,
  readerRole: ChatSenderRole
): Promise<ChatThreadSummary | null> {
  const existing = await getThreadSummary(pilgrimId);
  if (!existing) return null;

  const updated: ChatThreadSummary = {
    ...existing,
    unreadByMuthawwif:
      readerRole === "muthawwif" ? 0 : existing.unreadByMuthawwif,
    unreadByPilgrim: readerRole === "pilgrim" ? 0 : existing.unreadByPilgrim,
  };

  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand([
      "HSET",
      THREADS_KEY,
      pilgrimId,
      JSON.stringify(updated),
    ]);
  } else {
    getMemoryThreads().set(pilgrimId, updated);
  }

  return updated;
}

export async function clearThread(pilgrimId: string): Promise<void> {
  const cfg = getRedisConfig();
  if (cfg) {
    await redisCommand(["DEL", msgsKey(pilgrimId)]);
    await redisCommand(["HDEL", THREADS_KEY, pilgrimId]);
  }
  getMemoryMsgs().delete(pilgrimId);
  getMemoryThreads().delete(pilgrimId);
}
