"use client";

import { DOA_AUDIO_MAP } from "@/data/doa-audio-map";

let activeAudio: HTMLAudioElement | null = null;
let playbackToken = 0;

function normalizeKey(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function cleanSpeechText(raw: string, lang: "ar" | "id"): string {
  if (lang === "id") {
    return raw.replace(/\s+/g, " ").trim();
  }
  return raw
    .replace(/\(٣×\)|\(3x\)/gi, "")
    .replace(/\(للأموات\)\s*•\s*لَهُ\s*\(laki-laki\)\s*•\s*لَهَا\s*\(perempuan\)/g, "")
    .replace(/حَجَّكَ\s*\(عُمْرَتَكَ\)/g, "حَجَّكَ وَعُمْرَتَكَ")
    .replace(/\([^)]*\)/g, "")
    .replace(/lalu salam ke kanan[^.]*/gi, "")
    .replace(/\.\.\./g, " ")
    .replace(/[۝—•]/g, "، ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoChunks(text: string, maxLen = 185): string[] {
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

function playAudioUrl(
  url: string,
  token: number,
  rate: number
): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== playbackToken) {
      resolve(false);
      return;
    }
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
  style: "doa" | "chat",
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
    const arFactor = style === "doa" ? 0.8 : 0.92;
    utter.rate = Math.max(
      0.5,
      Math.min(1.5, rate * (lang === "ar" ? arFactor : 1))
    );

    const voices = window.speechSynthesis.getVoices();
    const preferredSaudi =
      lang === "ar"
        ? voices.find((v) => v.lang.toLowerCase().includes("ar-sa"))
        : undefined;
    const matched =
      preferredSaudi ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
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
    style?: "doa" | "chat";
    onStart?: () => void;
    onEnd?: () => void;
  }
): Promise<void> {
  stopSpeech();
  const myToken = playbackToken;
  const rate = options?.rate ?? 1;
  const loop = Boolean(options?.loop);
  const style: "doa" | "chat" = options?.style ?? (lang === "ar" ? "doa" : "chat");
  const norm = normalizeKey(text);
  if (!norm) {
    options?.onEnd?.();
    return;
  }

  options?.onStart?.();

  const mapped = lang === "ar" ? DOA_AUDIO_MAP[norm] : undefined;
  const speechText = mapped?.speechText || cleanSpeechText(norm, lang);
  const chunks = splitIntoChunks(speechText, 185);
  const maxLoops = loop ? 10 : 1;

  for (let loopIdx = 0; loopIdx < maxLoops && myToken === playbackToken; loopIdx++) {
    // 1. Authentic Qari Murottal playlist (Sheikh Mishary Rashid Alafasy via EveryAyah)
    if (mapped?.qariUrls && mapped.qariUrls.length > 0) {
      let qariFailed = false;
      for (const qUrl of mapped.qariUrls) {
        if (myToken !== playbackToken) return;
        const ok = await playAudioUrl(qUrl, myToken, rate);
        if (!ok) {
          qariFailed = true;
          break;
        }
      }
      if (!qariFailed) continue;
    }

    // 2. Pre-generated static Saudi Fusha Neural MP3 (instant & offline-ready)
    if (mapped?.staticFile) {
      if (myToken !== playbackToken) return;
      const ok = await playAudioUrl(mapped.staticFile, myToken, rate);
      if (ok) continue;
    }

    // 3. Dynamic Neural TTS (/api/tts) with Google fallback
    let usedServerAudio = false;
    for (const chunk of chunks) {
      if (myToken !== playbackToken) return;
      const apiUrl = `/api/tts?lang=${lang}&style=${style}&text=${encodeURIComponent(
        chunk
      )}`;
      const ok = await playAudioUrl(apiUrl, myToken, rate);
      if (ok) {
        usedServerAudio = true;
      } else {
        if (!usedServerAudio && myToken === playbackToken) {
          fallbackBrowserSpeech(speechText, lang, rate, style, options?.onEnd);
          return;
        }
        if (myToken === playbackToken) options?.onEnd?.();
        return;
      }
    }
  }

  if (myToken === playbackToken) {
    options?.onEnd?.();
  }
}
