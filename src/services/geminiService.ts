export function resetFridaySession() {
  // Client-side session state resetting
}

export async function getFridayResponse(prompt: string, history: { sender: "user" | "zoya", text: string }[] = [], personality?: string): Promise<string> {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, history, personality }),
    });
    if (!response.ok) {
      throw new Error(`Chat API server returned status ${response.status}`);
    }
    const data = await response.json();
    return data.text || "Ugh, fine. I have nothing to say.";
  } catch (error) {
    console.error("Gemini Chat Proxy Error:", error);
    return "Uff, mera dimaag kharab ho gaya hai. Try again later, Soumyo.";
  }
}

export async function getFridayAudio(text: string): Promise<string | null> {
  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok) {
      throw new Error(`TTS API server returned status ${response.status}`);
    }
    const data = await response.json();
    return data.audio || null;
  } catch (error) {
    console.error("Gemini TTS Proxy Error:", error);
    return null;
  }
}
