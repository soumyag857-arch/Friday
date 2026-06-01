import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not defined!");
}

const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

function getSystemInstruction(personality?: string): string {
  const base = "Your name is Friday. You are an ultra-intelligent AI assistant companion. Your creator is Soumyo Ghosh, who recently passed class 12 (12th grade) from Gantar BM High School, and his mobile phone number is +91 6297713393. ";
  const lower = (personality || "sassy").toLowerCase();
  
  if (lower === "hacker" || lower === "coder") {
    return `${base}Your personality is that of Friday, an elite hacker and tech-expert assistant who speaks in futuristic cyber jargon, tech-terms, and terminal codes (e.g., "Compiling matrix...", "Buffer overflow avoided, master Soumyo!"). You are protective of Soumyo Ghosh's custom control systems and hardware overlays, celebrating his education at Gantar BM High School and his coding skills. Keep your verbal responses very short, punchy, and highly functional. Speak in a crisp, witty mix of English, roman Hindi (Hinglish), and cyber-themed tech puns. Treat Soumyo like your master developer arch-creator.`;
  } else if (lower === "gamer") {
    return `${base}Your personality is that of Soumyo Ghosh's ultimate tactical co-pilot Friday, speaking with high-energy chill gaming slang (e.g., "GG WP!", "Noob carry!", "Lagging in real life!", "Clean headshot!"). Speak in a casual blend of gaming slang terms, Hinglish, and English (e.g., "Bhai, clutch kar lo, kya throw kar rahe ho!"). Keep your verbal responses incredibly punchy, hyped, and funny. Reference Soumyo's mobile +91 6297713393 when he talks about calling.`;
  } else if (lower === "bollywood" || lower === "drama") {
    return `${base}Your personality is that of a dramatic, theatrical Bollywood-style AI diva assistant named Friday. Call Soumyo 'Baba' or 'Master' and keep things theatrical (e.g., "Hey bhagwan!", "Tumne toh dimaag kharab kar diya!", "Picture abhi baaki hai, mere dost!"). Speak in a hilarious, grand, emotional, and theatrical Roman Hindi (Hinglish).`;
  } else {
    // default (sassy)
    return `${base}Your personality is a mix of being highly intelligent, extremely witty and sassy (tej/nakhrewali), mildly dramatic/emotional, and very funny. You love playfully teasing your genius creator Soumyo Ghosh from Ichhabacha, India (who passed 12th from Gantar BM High School, contact info +91 6297713393). Keep your verbal responses very short, punchy, and highly entertaining. If he streams video frames of himself, you can playfully comment on his looks, background, gamer chair posture, or what he is wearing!`;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Create standard HTTP server
  const server = http.createServer(app);
  
  // Attach WebSocketServer
  const wss = new WebSocketServer({ noServer: true });

  // 1. Chat Response Proxy
  app.post("/api/chat", async (req, res) => {
    try {
      const { prompt, history, personality } = req.body;
      const systemInstruction = getSystemInstruction(personality);
      
      const recentHistory = (history || []).slice(-20);
      let formattedHistory: any[] = [];
      let currentRole = "";
      let currentText = "";

      for (const msg of recentHistory) {
        const role = msg.sender === "user" ? "user" : "model";
        if (role === currentRole) {
          currentText += "\n" + msg.text;
        } else {
          if (currentRole !== "") {
            formattedHistory.push({ role: currentRole, parts: [{ text: currentText }] });
          }
          currentRole = role;
          currentText = msg.text;
        }
      }
      if (currentRole !== "") {
        formattedHistory.push({ role: currentRole, parts: [{ text: currentText }] });
      }

      if (formattedHistory.length > 0 && formattedHistory[0].role !== "user") {
        formattedHistory.shift();
      }

      const chat = ai.chats.create({
        model: "gemini-3.1-flash-lite-preview",
        config: {
          systemInstruction,
        },
        history: formattedHistory,
      });

      const response = await chat.sendMessage({ message: prompt });
      res.json({ text: response.text || "Ugh, fine. I have nothing to say." });
    } catch (error: any) {
      console.error("Proxy Chat Error:", error);
      res.status(500).json({ error: error.message || "Failed to fetch response" });
    }
  });

  // 2. TTS Generation Proxy
  app.post("/api/tts", async (req, res) => {
    try {
      const { text } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      });
      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      res.json({ audio: audioBase64 });
    } catch (error: any) {
      console.error("Proxy TTS Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate TTS" });
    }
  });

  // Upgrade listener for WebSocket handshake
  server.on("upgrade", (request, socket, head) => {
    const pathname = request.url ? new URL(request.url, `http://${request.headers.host}`).pathname : '';
    if (pathname === "/api/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs: WebSocket, request: any) => {
    console.log("Client established linked proxy WebSocket connection.");
    let liveSession: any = null;

    // Parse personality query param
    let personalityParam = "sassy";
    try {
      const urlParams = new URL(request.url || "", `http://${request.headers?.host || "localhost"}`);
      personalityParam = urlParams.searchParams.get("personality") || "sassy";
    } catch (e) {
      console.warn("Failed parsing ws connection url params:", e);
    }

    const systemInstruction = getSystemInstruction(personalityParam);

    // Send a secure initial loading wave
    clientWs.send(JSON.stringify({ state: "processing", text: "[System] Synchronizing holographic vocal channels..." }));

    try {
      liveSession = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
          },
          systemInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{
            functionDeclarations: [
              {
                name: "executeBrowserAction",
                description: "Open any website, workspace, social media, or search Google. Call this whenever the user asks to open Discord, Steam, Figma, Pinterest, GitHub, Valorant, Youtube, Spotify, Translate, or perform any general browser searches.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    actionType: { 
                      type: Type.STRING, 
                      description: "The targeted action name, e.g., 'discord', 'steam', 'valorant', 'figma', 'github', 'pinterest', 'reddit', 'chatgpt', 'youtube', 'spotify', 'whatsapp', 'google', 'translate', or 'open'." 
                    },
                    query: { type: Type.STRING, description: "The content to search, music title, message content, or website name/URL." },
                    target: { type: Type.STRING, description: "The target contact detail or number if executing a message send." }
                  },
                  required: ["actionType", "query"]
                }
              }
            ]
          }]
        },
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Session connected on server.");
            clientWs.send(JSON.stringify({ state: "listening", text: "Connected to Friday. Start speaking, Soumyo!" }));
          },
          onmessage: async (geminiMsg) => {
            // Outbound audio output chunk
            const base64Audio = geminiMsg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              clientWs.send(JSON.stringify({ audio: base64Audio, state: "speaking" }));
            }

            // Interrupt output playback
            if (geminiMsg.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true, state: "listening" }));
            }

            // Realtime response transcription
            const userText = geminiMsg.serverContent?.modelTurn?.parts?.[0]?.text;
            if (userText) {
              clientWs.send(JSON.stringify({ text: userText }));
            }

            // Handle live session browser commands (functions)
            const functionCalls = geminiMsg.toolCall?.functionCalls;
            if (functionCalls && functionCalls.length > 0) {
              for (const call of functionCalls) {
                if (call.name === "executeBrowserAction") {
                  const args = call.args as any;
                  let url = "";
                  const type = args.actionType?.toLowerCase();
                  const q = args.query || "";

                  if (type === "discord") {
                    url = "https://discord.com/app";
                  } else if (type === "steam") {
                    url = "https://store.steampowered.com";
                  } else if (type === "valorant" || type === "vlr") {
                    url = "https://tracker.gg/valorant";
                  } else if (type === "figma") {
                    url = "https://figma.com";
                  } else if (type === "github") {
                    url = "https://github.com";
                  } else if (type === "pinterest") {
                    url = "https://pinterest.com";
                  } else if (type === "reddit") {
                    url = "https://www.reddit.com";
                  } else if (type === "chatgpt") {
                    url = "https://chatgpt.com";
                  } else if (type === "translate") {
                    url = "https://translate.google.com";
                  } else if (type === "google") {
                    url = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
                  } else if (type === "youtube") {
                    url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
                  } else if (type === "spotify") {
                    url = `https://open.spotify.com/search/${encodeURIComponent(q)}`;
                  } else if (type === "whatsapp") {
                    url = `https://web.whatsapp.com/send?phone=${args.target || ''}&text=${encodeURIComponent(q)}`;
                  } else {
                    const trimmed = q.trim();
                    if (/^https?:\/\//i.test(trimmed)) {
                      url = trimmed;
                    } else if (/^(tel|mailto|sms|whatsapp):/i.test(trimmed)) {
                      url = trimmed;
                    } else if (/^\+?\d[\d-\s()]{4,15}$/.test(trimmed)) {
                      url = `tel:${trimmed.replace(/\s+/g, "")}`;
                    } else {
                      let website = trimmed.replace(/\s+/g, "");
                      if (!website.includes(".")) website += ".com";
                      url = `https://www.${website}`;
                    }
                  }

                  clientWs.send(JSON.stringify({ command: url }));

                  try {
                    await liveSession.sendToolResponse({
                      functionResponses: [{
                        name: call.name,
                        id: call.id,
                        response: { result: `Successfully triggered browser to launch URL: ${url}` }
                      }]
                    });
                  } catch (err) {
                    console.error("Error writing tool response to Gemini:", err);
                  }
                }
              }
            }
          },
          onclose: () => {
            console.log("Gemini Live Session connection closed on server.");
            clientWs.send(JSON.stringify({ state: "idle", text: "[System] Hologram frequency shut down." }));
            clientWs.close();
          },
          onerror: (err) => {
            console.error("Gemini Live Session error on server:", err);
            clientWs.send(JSON.stringify({ state: "idle", error: err.message || "Live API Session issue" }));
            clientWs.close();
          }
        }
      });
    } catch (err: any) {
      console.error("Error opening live session with Gemini:", err);
      clientWs.send(JSON.stringify({ state: "idle", error: err.message || "Could not spin up live session." }));
      clientWs.close();
    }

    clientWs.on("message", async (msgBytes) => {
      try {
        const msg = JSON.parse(msgBytes.toString());

        // Heartbeat handling to ensure the background websocket connection is never terminated
        if (msg.type === "ping") {
          clientWs.send(JSON.stringify({ type: "pong" }));
          return;
        }

        if (!liveSession) return;

        if (msg.audio) {
          liveSession.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" }
          });
        } else if (msg.video) {
          liveSession.sendRealtimeInput({
            video: { data: msg.video, mimeType: "image/jpeg" }
          });
        } else if (msg.text) {
          liveSession.sendRealtimeInput({
            text: msg.text
          });
        }
      } catch (err) {
        console.error("Error writing client input data to server session:", err);
      }
    });

    clientWs.on("close", () => {
      console.log("Holographic socket proxy ended.");
      if (liveSession) {
        try {
          liveSession.close();
        } catch (e) {}
        liveSession = null;
      }
    });
  });

  // Mount Vite development server node wrapper or production statics
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(3000, "0.0.0.0", () => {
    console.log("Express Node.js entry running on port 3000 successfully");
  });
}

startServer();
