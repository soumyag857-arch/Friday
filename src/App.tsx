import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  Mic, MicOff, Loader2, Volume2, VolumeX, Keyboard, Send, Trash2,
  Camera, CameraOff, Gamepad2, Code, MapPin, Sparkles, Brain, 
  User, ShieldCheck, Cpu, HelpCircle, Flame, Trophy, Music, Disc,
  SkipForward, Square
} from "lucide-react";
import { getFridayResponse, getFridayAudio, resetFridaySession } from "./services/geminiService";
import { processCommand } from "./services/commandService";
import { LiveSessionManager } from "./services/liveService";
import Visualizer from "./components/Visualizer";
import PermissionModal from "./components/PermissionModal";
import { playPCM } from "./utils/audioUtils";
import { motion, AnimatePresence } from "motion/react";

// Interactive HUD Imports
import { FridayPersonality } from "./types";
import PersonalitySwitcher from "./components/PersonalitySwitcher";
import GamerWingmate from "./components/GamerWingmate";
import DeviceSync from "./components/DeviceSync";
import VisualCoding from "./components/VisualCoding";
import MusicDeck, { TRACK_LIST } from "./components/MusicDeck";

// @ts-expect-error - image asset
import soumyoProfile from "./assets/images/soumyo_profile_1780304854432.png";

type AppState = "idle" | "listening" | "processing" | "speaking";

interface ChatMessage {
  id: string;
  sender: "user" | "zoya";
  text: string;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [personality, setPersonality] = useState<FridayPersonality>(() => {
    const saved = localStorage.getItem("friday_personality");
    return (saved as FridayPersonality) || "sassy";
  });

  const [leftPaneTab, setLeftPaneTab] = useState<"biometrics" | "personality" | "gamer" | "sync" | "music">("biometrics");
  const [centerPaneTab, setCenterPaneTab] = useState<"hologram" | "weaver">("hologram");

  // Global soundscape states playing at 50% low volume initially
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicIsPlaying, setMusicIsPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.5); // 50% default volume
  const [musicTrackIndex, setMusicTrackIndex] = useState(0);
  const [musicCurrentTime, setMusicCurrentTime] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);

  useEffect(() => {
    localStorage.setItem("friday_personality", personality);
  }, [personality]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("friday_chat_history");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
    return [];
  });
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
    localStorage.setItem("friday_chat_history", JSON.stringify(messages));
  }, [messages]);

  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (liveSessionRef.current) {
      liveSessionRef.current.isMuted = isMuted;
    }
  }, [isMuted]);

  // Modern Navigation Tabs for smaller viewports
  const [activeMobileTab, setActiveMobileTab] = useState<"vision" | "hologram" | "chat">("hologram");

  // Webcam States
  const [isCameraOn, setIsCameraOn] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [showTextInput, setShowTextInput] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const liveSessionRef = useRef<LiveSessionManager | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // WebCam Access Methods
  const startWebcam = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraOn(true);
    } catch (err) {
      console.error("Camera access failed:", err);
      setIsCameraOn(false);
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  };

  useEffect(() => {
    if (isCameraOn) {
      startWebcam();
    } else {
      stopWebcam();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraOn]);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  // Synchronize audio playback properties
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(TRACK_LIST[musicTrackIndex].url);
      audioRef.current.loop = true;
    }
    audioRef.current.volume = musicVolume;
  }, []);

  // Sync track URL change
  useEffect(() => {
    if (audioRef.current) {
      const wasPlaying = musicIsPlaying;
      
      audioRef.current.pause();
      audioRef.current.src = TRACK_LIST[musicTrackIndex].url;
      audioRef.current.load();
      audioRef.current.volume = musicVolume;
      audioRef.current.loop = true;
      audioRef.current.currentTime = 0;
      
      const handleMetadata = () => {
        if (audioRef.current) {
          setMusicDuration(audioRef.current.duration || 0);
        }
      };
      
      const handleTimeUpdate = () => {
        if (audioRef.current) {
          setMusicCurrentTime(audioRef.current.currentTime || 0);
        }
      };

      audioRef.current.addEventListener("loadedmetadata", handleMetadata);
      audioRef.current.addEventListener("timeupdate", handleTimeUpdate);

      if (wasPlaying) {
        audioRef.current.play().catch(err => {
          console.warn("Autoplay blocked on source change:", err);
          setMusicIsPlaying(false);
        });
      }

      return () => {
        if (audioRef.current) {
          audioRef.current.removeEventListener("loadedmetadata", handleMetadata);
          audioRef.current.removeEventListener("timeupdate", handleTimeUpdate);
        }
      };
    }
  }, [musicTrackIndex]);

  // Sync active play status
  useEffect(() => {
    if (audioRef.current) {
      if (musicIsPlaying) {
        audioRef.current.play().catch(err => {
          console.warn("Autoplay blocked by browser policy:", err);
          setMusicIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [musicIsPlaying]);

  // Sync volume change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  // Handle first touch autoplay trick at low volume 50%
  useEffect(() => {
    const startAudioOnInteraction = () => {
      if (!musicIsPlaying && audioRef.current && audioRef.current.paused) {
        setMusicIsPlaying(true);
      }
      document.removeEventListener("click", startAudioOnInteraction);
    };
    document.addEventListener("click", startAudioOnInteraction);
    return () => {
      document.removeEventListener("click", startAudioOnInteraction);
    };
  }, [musicIsPlaying]);

  // Sync active track changes
  const handleSelectMusicTrack = (idx: number) => {
    if (idx >= 0 && idx < TRACK_LIST.length) {
      setMusicTrackIndex(idx);
      setMusicIsPlaying(true);
    }
  };

  const handleNextMusicTrack = () => {
    setMusicTrackIndex(prev => (prev + 1) % TRACK_LIST.length);
    setMusicIsPlaying(true);
  };

  const handlePrevMusicTrack = () => {
    setMusicTrackIndex(prev => (prev - 1 + TRACK_LIST.length) % TRACK_LIST.length);
    setMusicIsPlaying(true);
  };

  const handleToggleMusic = () => {
    setMusicIsPlaying(prev => !prev);
  };

  const handleStopMusic = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setMusicCurrentTime(0);
    setMusicIsPlaying(false);
  };

  const handleChangeMusicVolume = (vol: number) => {
    setMusicVolume(Math.max(0, Math.min(1, vol)));
  };

  const handleSeekMusic = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setMusicCurrentTime(time);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, appState]);

  // Periodic capture interval sender during voice session
  useEffect(() => {
    let intervalId: any;
    if (isSessionActive && isCameraOn && liveSessionRef.current) {
      intervalId = setInterval(() => {
        if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          
          if (video.videoWidth && video.videoHeight) {
            canvas.width = 160; // Light size for zero-latency frame uploads
            canvas.height = Math.round((video.videoHeight / video.videoWidth) * 160);
            
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              
              const dataUrl = canvas.toDataURL("image/jpeg", 0.3); // Medium high compression
              const base64Data = dataUrl.split(",")[1];
              if (base64Data && liveSessionRef.current) {
                liveSessionRef.current.sendVideoFrame(base64Data);
              }
            }
          }
        }
      }, 2000); // 2000ms ensures streaming operates smoothly with modest bandwidth
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isSessionActive, isCameraOn]);

  const handleTextCommand = useCallback(async (finalTranscript: string) => {
    if (!finalTranscript.trim()) {
      setAppState("idle");
      return;
    }

    setMessages((prev) => [...prev, { id: Date.now().toString() + "_" + Math.random().toString(36).substring(2, 11), sender: "user", text: finalTranscript }]);
    
    // If live session is active, send text through it
    if (isSessionActive && liveSessionRef.current) {
      liveSessionRef.current.sendText(finalTranscript);
      return;
    }

    setAppState("processing");

    // 1. Check for browser commands
    const commandResult = processCommand(finalTranscript);

    let responseText = "";

    if (commandResult.isBrowserAction) {
      responseText = commandResult.action;
      setMessages((prev) => [...prev, { id: Date.now().toString() + "_" + Math.random().toString(36).substring(2, 11) + "-z", sender: "zoya", text: responseText }]);
      
      if (!isMuted) {
        setAppState("speaking");
        const audioBase64 = await getFridayAudio(responseText);
        if (audioBase64) {
          await playPCM(audioBase64);
        }
      }

      setAppState("idle");

      setTimeout(() => {
        if (commandResult.url) {
          window.open(commandResult.url, "_blank");
        }
      }, 1500);
    } else {
      // 2. General Chit-Chat via Gemini
      responseText = await getFridayResponse(finalTranscript, messagesRef.current, personality);
      setMessages((prev) => [...prev, { id: Date.now().toString() + "_" + Math.random().toString(36).substring(2, 11) + "-z", sender: "zoya", text: responseText }]);
      
      if (!isMuted) {
        setAppState("speaking");
        const audioBase64 = await getFridayAudio(responseText);
        if (audioBase64) {
          await playPCM(audioBase64);
        }
      }
      setAppState("idle");
    }
  }, [isMuted, isSessionActive, personality]);

  useEffect(() => {
    return () => {
      if (liveSessionRef.current) {
        liveSessionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = async () => {
    if (isSessionActive) {
      setIsSessionActive(false);
      if (liveSessionRef.current) {
        liveSessionRef.current.stop();
        liveSessionRef.current = null;
      }
      setAppState("idle");
      resetFridaySession();
    } else {
      try {
        setIsSessionActive(true);
        resetFridaySession();
        
        const session = new LiveSessionManager();
        session.isMuted = isMuted;
        session.personality = personality;
        liveSessionRef.current = session;
        
        session.onStateChange = (state) => {
          setAppState(state);
        };
        
        session.onMessage = (sender, text) => {
          setMessages((prev) => [...prev, { id: Date.now().toString() + "-" + sender, sender, text }]);
        };
        
        session.onCommand = (url) => {
          setTimeout(() => {
            window.open(url, "_blank");
          }, 1000);
        };

        await session.start();
      } catch (e) {
        console.error("Failed to start session", e);
        setShowPermissionModal(true);
        setIsSessionActive(false);
        setAppState("idle");
      }
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    
    handleTextCommand(textInput);
    setTextInput("");
    setShowTextInput(false);
  };

  // Quick Action Buttons for Soumyo Ghosh Interactive Profile
  const quickPrompts = [
    { label: "Roast my gaming 🎮", cmd: "Friday, roast my Valorant and CS:GO gaming skills" },
    { label: "Critique my web designs 💻", cmd: "Friday, design critique karo mere landing page details ka" },
    { label: "Dramatic tantrum! 🎭", cmd: "Friday, behave dramatically like a real Bollywood drama queen" },
    { label: "Ask about Ichhabacha 🏠", cmd: "Friday, what is so special about my hometown Ichhabacha?" },
    { label: "Analyze my camera view 👁️", cmd: "Friday, tell me what you see right now in my camera frame or background" }
  ];

  return (
    <div className="h-[100dvh] w-screen bg-[#03070b] text-white flex flex-col font-sans relative overflow-hidden m-0 p-0">
      {showPermissionModal && (
        <PermissionModal 
          onClose={() => setShowPermissionModal(false)} 
        />
      )}

      {/* Hidden Snapshot Canvas */}
      <canvas className="hidden" ref={canvasRef} />

      {/* Cinematic Ambient Background Gradients */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-violet-950/25 blur-[130px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-pink-950/20 blur-[130px] rounded-full" />
        <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-cyan-950/20 blur-[150px] rounded-full" />
      </div>

      {/* Modern Sci-fi Status Bar / Header */}
      <header className="relative w-full flex justify-between items-center z-20 shrink-0 px-6 py-4 md:px-12 border-b border-white/5 bg-black/30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-pink-500 flex items-center justify-center font-bold text-shadow shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            F
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-serif font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-pink-300">Friday</h1>
              <span className="text-[10px] font-mono border border-cyan-800/80 px-1.5 py-0.5 rounded text-cyan-400 bg-cyan-950/40">HUD v3.5</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-white/40 mt-0.5">
              <div className="flex items-center gap-1.5">
                <Cpu size={10} className="text-violet-400 animate-pulse" />
                <span>STREAMS: ACTIVE</span>
              </div>
              <span className="text-white/20">•</span>
              <span className="text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20 shadow-[0_0_8px_rgba(52,211,153,0.15)] flex items-center gap-1">
                <ShieldCheck size={10} className="text-emerald-400 animate-pulse" />
                BACKGROUND PLAY: SANCTIONED
              </span>
            </div>
          </div>
        </div>

        {/* Global Action Deck */}
        <div className="flex items-center gap-2">
          {/* Background Music quick controller */}
          <div className="flex items-center gap-1.5 bg-white/[0.03] border border-white/5 py-1 px-2 rounded-full mr-1 h-9">
            {musicIsPlaying && (
              <span className="text-[9px] font-mono text-pink-400 truncate max-w-[100px] hidden sm:inline mr-1 animate-pulse font-semibold">
                {TRACK_LIST[musicTrackIndex]?.title.split(" (")[0]}
              </span>
            )}
            <button
              onClick={handleToggleMusic}
              className={`p-1.5 rounded-full transition-all flex items-center justify-center cursor-pointer ${
                musicIsPlaying 
                  ? "bg-pink-600/30 border border-pink-500/40 text-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.2)]" 
                  : "bg-white/5 hover:bg-white/10 text-white/50 border border-white/5"
              }`}
              title={musicIsPlaying ? "Mute Background Soundscape" : "Start Background Soundscape (50% Volume)"}
            >
              <Music size={11} className={musicIsPlaying ? "animate-spin" : ""} style={{ animationDuration: "5s" }} />
            </button>

            {/* Quick Stop Button */}
            <button
              onClick={handleStopMusic}
              className="p-1.5 rounded-full transition-all flex items-center justify-center bg-white/5 hover:bg-red-600 hover:text-white border border-white/5 text-white/70 active:scale-90 cursor-pointer"
              title="Stop & Reset Audio"
            >
              <Square size={10} className="fill-current text-white" />
            </button>

            {/* Quick Song Change Button */}
            <button
              onClick={handleNextMusicTrack}
              className="p-1.5 rounded-full transition-all flex items-center justify-center bg-white/5 hover:bg-pink-600 hover:text-white border border-white/5 text-white/70 active:scale-90 cursor-pointer"
              title="Next Song / Change Track"
            >
              <SkipForward size={11} />
            </button>
          </div>

          {messages.length > 0 && (
            <button
              onClick={() => {
                if (confirm("Are you sure you want to clear the chat history?")) {
                  setMessages([]);
                  resetFridaySession();
                }
              }}
              className="p-2 rounded-full bg-white/5 hover:bg-red-500/20 hover:text-red-400 transition-all border border-white/10"
              title="Clear Chat History"
            >
              <Trash2 size={16} className="opacity-80" />
            </button>
          )}

          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-2 rounded-full border transition-all ${
              isMuted 
                ? "bg-red-950/40 border-red-500/30 text-red-400" 
                : "bg-white/5 border-white/10 hover:bg-white/10 text-white/80"
            }`}
            title={isMuted ? "Unmute Friday Voice Output" : "Mute Friday Voice Output"}
          >
            {isMuted ? (
              <VolumeX size={16} />
            ) : (
              <Volume2 size={16} />
            )}
          </button>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="flex-1 w-full relative z-10 overflow-hidden flex flex-col lg:flex-row p-4 md:p-6 lg:p-8 gap-6">
        
        {/* Mobile Navigation Tab Header */}
        <div className="flex lg:hidden w-full bg-[#081016]/80 p-1 border border-white/5 rounded-xl z-20 gap-1 shrink-0 mb-2">
          <button 
            onClick={() => setActiveMobileTab("vision")}
            className={`flex-1 py-2.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 transition-all ${
              activeMobileTab === "vision" ? "bg-violet-600 font-bold text-white shadow" : "text-white/50"
            }`}
          >
            <Camera size={14} />
            VISION HUD
          </button>
          <button 
            onClick={() => setActiveMobileTab("hologram")}
            className={`flex-1 py-2.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 transition-all ${
              activeMobileTab === "hologram" ? "bg-cyan-500/25 border border-cyan-400/30 font-bold text-cyan-400" : "text-white/50"
            }`}
          >
            <Brain size={14} />
            HOLOGRAM
          </button>
          <button 
            onClick={() => setActiveMobileTab("chat")}
            className={`flex-1 py-2.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-2 transition-all ${
              activeMobileTab === "chat" ? "bg-pink-600 font-bold text-white shadow" : "text-white/50"
            }`}
          >
            <HelpCircle size={14} />
            CHAT DECK
          </button>
        </div>

        {/* ================= PANE 1: DESIGN DECK & CONTROL MATRIX HUD ================= */}
        <div className={`
          lg:flex flex-col lg:w-1/4 h-full bg-[#050a0d]/80 border border-white/5 rounded-3xl p-5 overflow-hidden backdrop-blur-md relative
          ${activeMobileTab === "vision" ? "flex flex-1" : "hidden"}
        `}>
          
          {/* High-Tech Horizontal Workspace Tab Selector */}
          <div className="flex bg-black/60 p-1 border border-white/5 rounded-xl gap-0.5 shrink-0 mb-4 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setLeftPaneTab("biometrics")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${
                leftPaneTab === "biometrics" ? "bg-violet-600 text-white font-black" : "text-white/40 hover:text-white/70"
              }`}
            >
              Vision
            </button>
            <button
              onClick={() => setLeftPaneTab("personality")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${
                leftPaneTab === "personality" ? "bg-violet-600 text-white font-black" : "text-white/40 hover:text-white/70"
              }`}
            >
              Persona
            </button>
            <button
              onClick={() => setLeftPaneTab("gamer")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${
                leftPaneTab === "gamer" ? "border border-pink-500/30 text-white font-black bg-pink-950/20 shadow-[0_0_8px_rgba(236,72,153,0.2)]" : "text-white/40 hover:text-white/70"
              }`}
            >
              Gamer
            </button>
            <button
              onClick={() => setLeftPaneTab("sync")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${
                leftPaneTab === "sync" ? "bg-violet-600 text-white font-black" : "text-white/40 hover:text-white/70"
              }`}
            >
              Sync
            </button>
            <button
              onClick={() => setLeftPaneTab("music")}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${
                leftPaneTab === "music" ? "bg-pink-600 text-white font-black shadow-[0_0_8px_rgba(236,72,153,0.3)]" : "text-white/40 hover:text-white/70"
              }`}
            >
              Music
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide flex flex-col">
            {leftPaneTab === "biometrics" ? (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <Camera size={16} className="text-violet-400 animate-pulse" />
                    <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#8b5cf6]">MEMBER BIOMETRICS</h2>
                  </div>
                  <button
                    onClick={() => setIsCameraOn(!isCameraOn)}
                    className={`p-1.5 rounded-lg border transition-all text-xs flex items-center gap-1.5 cursor-pointer ${
                      isCameraOn 
                        ? "bg-violet-950/30 border-violet-500/30 text-violet-400" 
                        : "bg-white/5 border-white/10 text-white/50"
                    }`}
                  >
                    {isCameraOn ? <Camera size={12} /> : <CameraOff size={11} />}
                    <span className="font-mono text-[10px]">{isCameraOn ? "SYNCED" : "OFFLINED"}</span>
                  </button>
                </div>

                {/* Holographic Webcam Stream Port */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black/60 border border-white/10 flex items-center justify-center mb-5 shrink-0 group">
                  {isCameraOn ? (
                    <>
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        id="camera-preview-feed"
                        className="w-full h-full object-cover grayscale brightness-110 contrast-125 rounded-2xl" 
                      />
                      
                      {/* Simulated Targeting Reticle Overlays */}
                      <div className="absolute inset-0 border-[2px] border-violet-500/20 m-3 pointer-events-none rounded-xl" />
                      <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-violet-400/60 pointer-events-none" />
                      <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-violet-400/60 pointer-events-none" />
                      <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-violet-400/60 pointer-events-none" />
                      <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-violet-400/60 pointer-events-none" />
                      
                      <div className="absolute top-1/2 left-1/2 -ml-3 -mt-3 w-6 h-6 border border-cyan-400/30 rounded-full animate-ping pointer-events-none" />
                      
                      {/* Horizontal scanning light bar */}
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_10px_rgba(34,211,238,0.5)] opacity-50 animate-[scan_3s_linear_infinite]" />
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-6 text-center text-white/30">
                      <CameraOff size={24} className="opacity-50" />
                      <span className="font-mono text-xs">BIOMETRIC CAMERA FEED INACTIVE</span>
                    </div>
                  )}

                  {/* Top Indicator */}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 border border-cyan-500/30 flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isCameraOn ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                    <span className="text-[9px] font-mono text-white/70">VISION_FEED_LOCK</span>
                  </div>
                </div>

                {/* Creator Profile Metadata Section */}
                <div className="flex-1 overflow-y-auto scrollbar-hide space-y-4">
                  <div className="p-4 bg-white/[0.02]/30 border border-white/5 rounded-2xl relative overflow-hidden backdrop-blur-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-violet-500/10 to-transparent rounded-bl-full" />
                    <div className="flex items-center gap-4 mb-2">
                      <div className="relative w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-violet-500 to-pink-500">
                        <img 
                          src={soumyoProfile} 
                          alt="Soumyo Ghosh Profile" 
                          className="w-full h-full rounded-full object-cover border border-black/40"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest">MASTER ARCHITECT</div>
                        <h3 className="text-sm font-bold font-serif tracking-wide text-white flex items-center gap-1">
                          Soumyo Ghosh
                          <Sparkles size={11} className="text-violet-400 animate-pulse" />
                        </h3>
                      </div>
                    </div>
                    
                    <div className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center py-1 border-b border-white/5">
                        <span className="text-white/40 font-mono">STATUS:</span>
                        <span className="text-white font-serif font-semibold">Lead Developer</span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-white/5">
                        <span className="text-white/40 font-mono">EDUCATION:</span>
                        <span className="text-violet-300 font-mono text-[11px] font-medium text-right">
                          12th Pass, Gantar BM High School
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-white/5">
                        <span className="text-white/40 font-mono">MOBILE NO:</span>
                        <span className="text-emerald-400 font-mono font-medium">
                          +91 6297713393
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-white/40 font-mono">LOCATION:</span>
                        <span className="text-pink-400 font-mono flex items-center gap-1">
                          <MapPin size={10} /> Ichhabacha, India
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Activities Hub Widgets */}
                  <div className="p-4 bg-[#081116] border border-cyan-500/15 rounded-2xl relative overflow-hidden">
                    <h4 className="text-[10px] font-mono font-bold text-cyan-400 tracking-wider flex items-center gap-1.5 mb-2.5">
                      <Code size={12} /> VISUAL & CODE ENGINEERING
                    </h4>
                    <p className="text-xs text-white/70 leading-relaxed font-serif">
                      Crafting elite, modern glassmorphic layouts & full-spectrum interactive dashboards on Node/React engines.
                    </p>
                  </div>

                  <div className="p-4 bg-[#140b17] border border-pink-500/15 rounded-2xl relative overflow-hidden">
                    <h4 className="text-[10px] font-mono font-bold text-pink-400 tracking-wider flex items-center gap-1.5 mb-2.5">
                      <Gamepad2 size={12} /> MASSIVE MULTIPLAYER GAMING
                    </h4>
                    <p className="text-xs text-white/70 leading-relaxed font-serif">
                      Hooked on fast tactical skirmishes, high FPS competitive shooters, Valorant tactics, and deep exploration worlds.
                    </p>
                  </div>
                </div>
              </div>
            ) : leftPaneTab === "personality" ? (
              <PersonalitySwitcher currentPersonality={personality} onChangePersonality={(p) => setPersonality(p)} />
            ) : leftPaneTab === "gamer" ? (
              <GamerWingmate onAddMessage={(sender, text) => setMessages(prev => [...prev, { id: Date.now().toString() + "_" + Math.random().toString(36).substring(2, 11), sender, text }])} personality={personality} />
            ) : leftPaneTab === "music" ? (
              <MusicDeck
                isPlaying={musicIsPlaying}
                musicVolume={musicVolume}
                currentTrackIndex={musicTrackIndex}
                currentTime={musicCurrentTime}
                duration={musicDuration}
                onTogglePlay={handleToggleMusic}
                onStopPlay={handleStopMusic}
                onChangeVolume={handleChangeMusicVolume}
                onSelectTrack={handleSelectMusicTrack}
                onNextTrack={handleNextMusicTrack}
                onPrevTrack={handlePrevMusicTrack}
                onSeek={handleSeekMusic}
              />
            ) : (
              <DeviceSync />
            )}
          </div>
        </div>

        {/* ================= PANE 2: THE ENLIGHTENED CORE ================= */}
        <div className={`
          lg:flex flex-col lg:w-2/4 justify-between relative h-full
          ${activeMobileTab === "hologram" ? "flex flex-1" : "hidden"}
        `}>
          
          {/* Central Workspace Navigation and Trigger Tab */}
          <div className="mx-auto flex bg-black/60 p-1 border border-white/5 rounded-full gap-1 shrink-0 mb-4 w-fit z-20 relative">
            <button
              onClick={() => setCenterPaneTab("hologram")}
              className={`py-1.5 px-4 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                centerPaneTab === "hologram" 
                  ? "bg-cyan-500 text-black font-extrabold shadow-[0_0_12px_rgba(34,211,238,0.4)]" 
                  : "text-white/50 hover:text-white"
              }`}
            >
              Hologram Avatar
            </button>
            <button
              onClick={() => setCenterPaneTab("weaver")}
              className={`py-1.5 px-4 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                centerPaneTab === "weaver" 
                  ? "bg-violet-600 text-white font-extrabold shadow-[0_0_12px_rgba(139,92,246,0.4)]" 
                  : "text-white/50 hover:text-white"
              }`}
            >
              Logic Weaver
            </button>
          </div>

          {/* Main Core Viewport area */}
          <div className="flex-1 w-full flex flex-col justify-center relative overflow-hidden min-h-0">
            {centerPaneTab === "hologram" ? (
              <div className="flex-1 w-full flex items-center justify-center relative overflow-hidden">
                <Visualizer state={appState} personality={personality} />

                {/* Quick-Scan Sassy Banner */}
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-sm px-4">
                  <div className="py-2.5 px-4 bg-black/80 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-between text-xs font-mono shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
                    <div className="flex items-center gap-2">
                      <Flame size={14} className="text-pink-400 animate-pulse" />
                      <span className="text-white/60">SYSTEM FEELINGS:</span>
                    </div>
                    <span className="text-pink-400 font-bold tracking-wide uppercase">
                      {appState === "speaking" ? `${personality} active` : appState === "listening" ? "listening feed" : "awaiting directive"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0">
                <VisualCoding onExecuteCommand={(cmd) => handleTextCommand(cmd)} />
              </div>
            )}
          </div>

          {/* Live Subtitles overlay */}
          <div className="h-10 text-center shrink-0 mb-4 px-4">
            <AnimatePresence mode="wait">
              {appState === "processing" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-xs font-mono text-cyan-300 animate-pulse"
                >
                  Analyzing biometrics & parsing speech vectors...
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ================= PANE 3: CHAT DIALOGUE & CONSOLE ================= */}
        <div className={`
          lg:flex lg:w-1/4 h-full flex-col justify-between bg-[#04090c]/85 border border-white/5 rounded-3xl p-5 overflow-hidden backdrop-blur-md relative
          ${activeMobileTab === "chat" ? "flex flex-1" : "hidden"}
        `}>
          <div className="flex items-center justify-between mb-3.5 shrink-0 border-b border-white/5 pb-2.5">
            <div className="flex items-center gap-2">
              <HelpCircle size={15} className="text-pink-400" />
              <h2 className="text-xs font-mono font-bold tracking-widest text-[#ec4899] uppercase">TRANSMISSION FEED</h2>
            </div>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-pink-500/10 text-pink-300 border border-pink-500/20 uppercase tracking-widest">REALTIME</span>
          </div>

          {/* Sassy Transcriptions & Logs List */}
          <div 
            id="friday-messages-viewer"
            ref={messagesContainerRef}
            className="flex-1 w-full overflow-y-auto scrollbar-hide space-y-3 mb-4 pr-1"
          >
            {messages.length === 0 ? (
              <div className="h-full w-full flex flex-col items-center justify-center text-center p-6 text-white/30 space-y-3 font-serif">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Flame size={18} className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-pink-500 opacity-60" />
                </div>
                <div>
                  <p className="text-xs font-mono text-white/40 uppercase mb-1">LOG IS EMPTY</p>
                  <p className="text-xs italic">"Ask me anything or trigger the voice session so I can mock your posture, Soumyo!"</p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex items-start gap-2.5 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div className="shrink-0 mt-1">
                    {msg.sender === "user" ? (
                      <img 
                        src={soumyoProfile} 
                        alt="Soumyo" 
                        className="w-6 h-6 rounded-full object-cover border border-violet-500/30 shadow-[0_0_8px_rgba(139,92,246,0.2)]"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-pink-500 flex items-center justify-center text-[9px] font-bold text-white shadow-[0_0_8px_rgba(236,72,153,0.3)]">
                        F
                      </div>
                    )}
                  </div>
                  <div className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"} max-w-[80%]`}>
                    <div className={`text-[9px] font-mono mb-0.5 ${msg.sender === "user" ? "text-violet-400/80" : "text-pink-400/80"}`}>
                      {msg.sender === "user" ? "Soumyo Ghosh" : "Friday"}
                    </div>
                    <div className={`
                      p-3 rounded-2xl text-xs leading-relaxed font-serif relative overflow-hidden backdrop-blur-sm
                      ${msg.sender === "user" 
                        ? "bg-violet-900/15 border border-violet-500/20 text-violet-100 rounded-tr-sm" 
                        : "bg-pink-900/10 border border-pink-500/15 text-pink-100 rounded-tl-sm"
                      }
                    `}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Dynamic Interactive Quick Action Deck (Soumyo Custom Features!) */}
          <div className="shrink-0 space-y-2 pb-1 bg-black/10 p-2 rounded-2xl border border-white/5 mb-3">
            <div className="text-[9px] font-mono text-white/40 uppercase tracking-wider pl-1 font-bold flex items-center gap-1">
              <Trophy size={10} className="text-cyan-400" /> QUICK INTERACTIVE BEHAVIORS
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto scrollbar-hide">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleTextCommand(p.cmd)}
                  className="py-1 px-2 text-[10px] font-mono border border-white/10 hover:border-violet-400 bg-white/5 hover:bg-violet-500/10 text-white/80 rounded-lg transition-all"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

      </main>

      {/* Futuristic Bottom Controls Terminal */}
      <footer className="relative bottom-0 left-0 w-full flex flex-col items-center justify-center pb-6 md:pb-8 pt-2 z-20 shrink-0 gap-4 bg-black/40 border-t border-white/5 backdrop-blur-md">
        
        {/* Animated text input drawer */}
        <AnimatePresence>
          {showTextInput && (
            <motion.form 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              onSubmit={handleTextSubmit}
              className="w-full max-w-sm md:max-w-md flex items-center gap-2 bg-[#060a0d] border border-cyan-500/20 rounded-full p-1 pl-4 backdrop-blur-md shadow-[0_8px_32px_rgba(34,211,238,0.15)]"
            >
              <input 
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Submit text diagnostic directly..."
                className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/30 text-xs font-mono"
                autoFocus
              />
              <button 
                type="submit"
                disabled={!textInput.trim()}
                className="p-2 mr-0.5 rounded-full bg-cyan-500 hover:bg-cyan-600 disabled:opacity-30 disabled:hover:bg-cyan-500 transition-colors text-black"
              >
                <Send size={14} />
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Master Control Board Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleListening}
            className={`
              group relative flex items-center gap-3 px-8 py-3.5 rounded-full font-mono text-sm tracking-wide transition-all duration-300 shadow-2xl border
              ${
                isSessionActive
                  ? "bg-red-500/20 text-red-400 border-red-500/50 hover:bg-red-500/30"
                  : "bg-gradient-to-tr from-violet-600 to-pink-600 text-white border-violet-400/30 hover:scale-105 hover:from-violet-500 hover:to-pink-500"
              }
            `}
          >
            {isSessionActive ? (
              <>
                <MicOff size={16} />
                <span>TERMINATE CONNECT</span>
              </>
            ) : (
              <>
                <Mic size={16} className="group-hover:animate-bounce" />
                <span>START SYSTEM FEED</span>
              </>
            )}
          </button>
          
          {!isSessionActive && (
            <button
              onClick={() => setShowTextInput(!showTextInput)}
              className="p-3.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors shadow-2xl text-white/80"
              title="Manual Command Bar"
            >
              <Keyboard size={16} className="opacity-80" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
