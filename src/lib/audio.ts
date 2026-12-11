"use client";

let activeAudio: HTMLAudioElement | null = null;
let playbackToken = 0;

function splitIntoChunks(text: string, maxLen = 165): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const chunks: string[] = [];
  const sentences = cleaned.split(/(?<=[.!?،؛۝])\s+/);

  let current = "";
  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length <= maxLen) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        const words = sentence.split(" ");
        current = "";
        for (const w of words) {
          if ((current + " " + w).trim().length <= maxLen) {
            current = (current + " " + w).trim();
          } else {
            if (current) chunks.push(current);
            current = w.slice(0, maxLen);
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function stopSpeech(): void {
  playbackToken++;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function playSingleChunkViaApi(
  chunk: string,
  lang: "ar" | "id",
  token: number,
  rate: number
): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== playbackToken) {
      resolve(false);
      return;
    }
    const url = `/api/tts?lang=${lang}&text=${encodeURIComponent(chunk)}`;
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.5, Math.min(1.5, rate));
    activeAudio = audio;

    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      resolve(true);
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      resolve(false);
    };

    audio.play().catch(() => {
      if (activeAudio === audio) activeAudio = null;
      resolve(false);
    });
  });
}

function fallbackBrowserSpeech(
  text: string,
  lang: "ar" | "id",
  rate: number,
  onDone?: () => void
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onDone?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const targetPrefix = lang === "ar" ? "ar" : "id";
    utter.lang = lang === "ar" ? "ar-SA" : "id-ID";
    utter.rate = Math.max(0.5, Math.min(1.5, rate * (lang === "ar" ? 0.9 : 1)));

    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(targetPrefix)
    );
    if (matched) utter.voice = matched;

    utter.onend = () => onDone?.();
    utter.onerror = () => onDone?.();
    window.speechSynthesis.speak(utter);
  } catch {
    onDone?.();
  }
}

export async function playSpeech(
  text: string,
  lang: "ar" | "id" = "ar",
  options?: {
    rate?: number;
    loop?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  }
): Promise<void> {
  stopSpeech();
  const myToken = playbackToken;
  const chunks = splitIntoChunks(text, 165);
  if (chunks.length === 0) {
    options?.onEnd?.();
    return;
  }

  const rate = options?.rate ?? 1;
  const loop = Boolean(options?.loop);
  options?.onStart?.();

  let usedServerAudio = false;
  let loopsDone = 0;
  const maxLoops = loop ? 10 : 1;

  while (loopsDone < maxLoops && myToken === playbackToken) {
    for (const chunk of chunks) {
      if (myToken !== playbackToken) return;
      const ok = await playSingleChunkViaApi(chunk, lang, myToken, rate);
      if (ok) {
        usedServerAudio = true;
      } else {
        if (!usedServerAudio && myToken === playbackToken) {
          fallbackBrowserSpeech(text, lang, rate, options?.onEnd);
          return;
        }
        if (myToken === playbackToken) options?.onEnd?.();
        return;
      }
    }
    loopsDone++;
  }

  if (myToken === playbackToken) {
    options?.onEnd?.();
  }
}
