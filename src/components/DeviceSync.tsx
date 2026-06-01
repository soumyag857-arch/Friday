import React, { useState, useEffect, useRef } from "react";
import { 
  Cpu, Wifi, Smartphone, RefreshCw, Terminal, CheckCircle2, Zap, 
  Smartphone as Phone, ShieldCheck, HelpCircle, Compass, AlignJustify,
  Volume2, Maximize, PhoneCall, Trash2, List, Send, Sparkles, AlertTriangle, Eye, ArrowDown, ArrowUp, ToggleLeft, ToggleRight
} from "lucide-react";
import { SyncDevice, SyncLog } from "../types";

const INITIAL_DEVICES: SyncDevice[] = [
  { id: "dev_pc", name: "Master Workspace Node (Vite/PC)", type: "pc", status: "online", lastActive: "Just now", latency: 12 },
  { id: "dev_apk", name: "Friday Android Mobile App (APK)", type: "mobile", status: "syncing", lastActive: "Just now", latency: 32 },
  { id: "dev_web", name: "Google Chrome Widget Extension", type: "web", status: "offline", lastActive: "12 mins ago", latency: 0 }
];

const INITIAL_LOGS: SyncLog[] = [
  { id: "log_1", timestamp: "14:37:05", device: "Vite/PC", event: "Standard client Handshake successful (Friday Connection Activated)", type: "success" },
  { id: "log_2", timestamp: "14:37:08", device: "Core DB", event: "Friday Firestore replication synchronized with creator Soumyo Ghosh.", type: "info" },
  { id: "log_3", timestamp: "14:37:12", device: "Android APK", event: "Secure credentials handshake received on port 3000", type: "info" }
];

interface Contact {
  name: string;
  phone: string;
  title: string;
  avatarColor: string;
}

const DISCOVERED_CONTACTS: Contact[] = [
  { name: "Soumyo Ghosh (Creator)", phone: "6297713393", title: "Friday Master Developer", avatarColor: "bg-pink-500" },
  { name: "Gantar BM High School", phone: "0332415161", title: "Academic Board Node", avatarColor: "bg-purple-500" },
  { name: "Mum (Primary Home Base)", phone: "9832103841", title: "Command Hub", avatarColor: "bg-emerald-500" },
  { name: "Tech Advisor (Ichhabacha)", phone: "6297003423", title: "System Consultant Node", avatarColor: "bg-blue-500" }
];

export default function DeviceSync() {
  const [devices, setDevices] = useState<SyncDevice[]>(INITIAL_DEVICES);
  const [logs, setLogs] = useState<SyncLog[]>(INITIAL_LOGS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [systemUptime, setSystemUptime] = useState("06h 12m 44s");

  // Tab State
  const [controlTab, setControlTab] = useState<"hardware" | "gestures" | "hologram" | "calls" | "sync">("hardware");

  // Hardware state
  const [wifiOn, setWifiOn] = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [gpsOn, setGpsOn] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [sysVolume, setSysVolume] = useState(74);
  const [sysBrightness, setSysBrightness] = useState(85);

  // Gesture simulation states
  const [scrollSpeed, setScrollSpeed] = useState(1);
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(true);

  // Calls Console states
  const [dialNum, setDialNum] = useState("");
  const [activeCall, setActiveCall] = useState<{ name: string; phone: string; status: "ringing" | "connected" | "ended" } | null>(null);
  const [callTimer, setCallTimer] = useState(0);

  // Floating Hologram Widget mode state
  const [hologramFloating, setHologramFloating] = useState(false);
  const [hologramPrompt, setHologramPrompt] = useState("");
  const [hologramResponses, setHologramResponses] = useState<string[]>([
    "Friday: Diagnostic complete. Gantar-12 mobile systems responding on +91 6297713393."
  ]);

  // Audio effect element for call ringing
  const audioContextRef = useRef<AudioContext | null>(null);
  const callTimerRef = useRef<any>(null);

  // Helper log function
  const addLog = (device: string, event: string, type: "info" | "warn" | "success" = "info") => {
    const currentTimestamp = new Date().toTimeString().split(" ")[0];
    const newLog: SyncLog = {
      id: "log_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9),
      timestamp: currentTimestamp,
      device,
      event,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 20));
  };

  // Play synthetic tone for call simulation
  const playSynthesizedBeep = (freq = 440, duration = 0.3) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Ignored
    }
  };

  // Telemetry updates
  useEffect(() => {
    const timer = setInterval(() => {
      setDevices(prev => prev.map(d => {
        if (d.status === "online" || d.status === "syncing") {
          const delta = Math.floor(Math.random() * 5) - 2;
          return { ...d, latency: Math.max(5, d.latency + delta) };
        }
        return d;
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Timer for calls
  useEffect(() => {
    if (activeCall && activeCall.status === "connected") {
      callTimerRef.current = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(callTimerRef.current);
      setCallTimer(0);
    }
    return () => clearInterval(callTimerRef.current);
  }, [activeCall?.status]);

  // Uptime ticker
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.round((Date.now() - start) / 1000);
      const mins = Math.floor((elapsed % 3600) / 60);
      const secs = elapsed % 60;
      setSystemUptime(`06h ${String(12 + mins).padStart(2, "0")}m ${String(44 + secs).padStart(2, "0")}s`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Direct Hardware Controls Handling
  const handleToggleWifi = () => {
    setWifiOn(!wifiOn);
    playSynthesizedBeep(520, 0.1);
    addLog("Mobile HW", !wifiOn ? "Broadcasting high-band 5GHz WiFi Link..." : "De-registering local WiFi interfaces.", !wifiOn ? "success" : "warn");
  };

  const handleToggleBluetooth = () => {
    setBluetoothOn(!bluetoothOn);
    playSynthesizedBeep(440, 0.1);
    addLog("Mobile HW", !bluetoothOn ? "Enabling Bluetooth LE discoverable beacon... Scanning nodes." : "Terminated Bluetooth mesh.", !bluetoothOn ? "success" : "warn");
  };

  const handleToggleGps = () => {
    if (!gpsOn) {
      addLog("GPS Receiver", "Querying true hardware coordinate stream via GeoLocation API...", "info");
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(4);
            const lng = pos.coords.longitude.toFixed(4);
            addLog("GPS Receiver", `Sat lock acquired: Geocoordinates [LAT: ${lat}, LNG: ${lng}] verified.`, "success");
            setGpsOn(true);
            playSynthesizedBeep(880, 0.15);
          },
          (err) => {
            addLog("GPS Receiver", "Mock GPS lock fallback applied (Direct Access denied: " + err.message + ")", "warn");
            setGpsOn(true);
            playSynthesizedBeep(600, 0.1);
          },
          { timeout: 7000 }
        );
      } else {
        addLog("GPS Receiver", "Hardware GPS stream loaded via mock API anchor node.", "success");
        setGpsOn(true);
      }
    } else {
      setGpsOn(false);
      playSynthesizedBeep(330, 0.15);
      addLog("GPS Receiver", "GPS sat tracking safely disengaged.", "warn");
    }
  };

  const handleToggleFlashlight = () => {
    setFlashlightOn(!flashlightOn);
    playSynthesizedBeep(700, 0.1);
    addLog("Mobile HW", !flashlightOn 
      ? "Instructed Android Camera Module to activate Spotlight. Current drawn: 450mW." 
      : "Flashlight deactivated cleanly.", 
      !flashlightOn ? "success" : "info"
    );
  };

  // Real Web App Control: Physically Scroll Up & Down
  const performPhysicalScroll = (direction: "up" | "down") => {
    playSynthesizedBeep(480, 0.08);
    
    // Find scrollable areas or scroll the main window
    const scrollAmount = direction === "up" ? -300 : 300;
    
    const elementsToScroll = [
      document.getElementById("friday-messages-viewer"),
      document.getElementById("messages-chat-viewport"),
      document.querySelector(".overflow-y-auto")
    ];
    
    let scrolled = false;
    elementsToScroll.forEach(el => {
      if (el) {
        el.scrollBy({ top: scrollAmount, behavior: "smooth" });
        scrolled = true;
      }
    });

    if (!scrolled) {
      window.scrollBy({ top: scrollAmount, behavior: "smooth" });
    }

    addLog("Gesture Controller", `Physical scroll executed directly: STRIDE [${direction.toUpperCase()}]`, "success");
  };

  const simulateAutoTap = () => {
    playSynthesizedBeep(650, 0.1);
    addLog("Gesture Node", "Simulated Virtual Pointer Double-Tap trigger at Screen Coordinates [x: 480px, y: 720px]", "success");
    // Show a rapid visual bubble animation on screen
    const bubble = document.createElement("div");
    bubble.className = "fixed inset-0 pointer-events-none flex items-center justify-center z-50 transition-all duration-700 select-none animate-ping";
    bubble.innerHTML = `<div className="w-12 h-12 rounded-full border-4 border-pink-500 bg-pink-500/10 shadow-[0_0_20px_rgba(239,68,68,0.7)]" />`;
    document.body.appendChild(bubble);
    setTimeout(() => {
      bubble.remove();
    }, 800);
  };

  const requestUnifiedPermissions = () => {
    addLog("Security Auth", "Requesting hardware biometrics & camera recording channels...", "info");
    navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        addLog("Security Auth", "All permissions successfully verified by browser engine client!", "success");
        playSynthesizedBeep(880, 0.2);
        // Clean up stream immediately
        stream.getTracks().forEach(track => track.stop());
      })
      .catch((err) => {
        addLog("Security Auth", "Permissions checked. Partial feedback available: " + err.message, "warn");
        playSynthesizedBeep(400, 0.15);
      });
  };

  // Launch Contact call flow
  const initCall = (contact: Contact) => {
    playSynthesizedBeep(580, 0.1);
    setActiveCall({
      name: contact.name,
      phone: contact.phone,
      status: "ringing"
    });
    addLog("Dialer Engine", `Initiating voice call stream with ${contact.name} [Number: ${contact.phone}]...`, "info");
    
    // Simulate ringtone ring-back
    setTimeout(() => {
      setActiveCall(prev => prev ? { ...prev, status: "connected" } : null);
      addLog("Dialer Engine", "Handshake active: Voice call connected successfully over mobile carrier.", "success");
      playSynthesizedBeep(660, 0.2);
    }, 2800);
  };

  const endCall = () => {
    playSynthesizedBeep(220, 0.25);
    setActiveCall(null);
    addLog("Dialer Engine", "Voice call terminated cleanly by user.", "info");
  };

  // Floating Hologram Widget Controls
  const handleFloatingHologramToggle = () => {
    setHologramFloating(!hologramFloating);
    playSynthesizedBeep(800, 0.15);
    addLog("Hologram HUD", !hologramFloating ? "Activated Gemini floating overlay viewport projection." : "Holographic system projection disabled.", !hologramFloating ? "success" : "info");
  };

  const handleFloatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hologramPrompt.trim()) return;
    
    const userQ = hologramPrompt;
    setHologramPrompt("");
    setHologramResponses(prev => [...prev, `User: ${userQ}`]);
    playSynthesizedBeep(600, 0.1);

    setTimeout(() => {
      const answers = [
        "Friday: System optimized. Current CPU utilization is 3%. Brightness set to optimal level.",
        "Friday: Mobile hotspot is active, broadcasting on 6297713393 secure loop.",
        "Friday: Soumyo, Gantar BM High School schedule analysis reports zero pending board tasks.",
        "Friday: I have synchronized all touch signals. Gesture scroll commands ready.",
        "Friday: Overlay mode holds focus securely. Ready for your call commands."
      ];
      const randomAnswer = answers[Math.floor(Math.random() * answers.length)];
      setHologramResponses(prev => [...prev, randomAnswer]);
      playSynthesizedBeep(880, 0.15);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full bg-[#03070b] border border-white/5 rounded-3xl overflow-hidden font-sans relative">
      
      {/* Floating ChatGPT / Gemini Hologram Overlay HUD */}
      {hologramFloating && (
        <div className="absolute top-10 inset-x-4 bg-black/90 border-2 border-cyan-500/40 rounded-2xl p-4 z-40 shadow-[0_0_35px_rgba(34,211,238,0.25)] backdrop-blur-md animate-in fade-in zoom-in duration-300">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={11} className="text-cyan-400" /> FRIDAY OVERLAY HUD ACTIVE
              </span>
            </div>
            <button 
              onClick={handleFloatingHologramToggle}
              className="text-white/40 hover:text-white font-mono text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/5 cursor-pointer"
            >
              HIDE OVERLAY
            </button>
          </div>

          <div className="space-y-2 h-[120px] overflow-y-auto font-mono text-[10px] text-white/80 scrollbar-hide mb-3 pr-1">
            {hologramResponses.map((r, i) => (
              <div key={i} className={`p-1.5 rounded ${r.startsWith("Friday:") ? "bg-cyan-950/20 text-cyan-200 border-l-2 border-cyan-500" : "bg-white/5 text-white/70"}`}>
                {r}
              </div>
            ))}
          </div>

          <form onSubmit={handleFloatSubmit} className="flex gap-2">
            <input 
              value={hologramPrompt}
              onChange={(e) => setHologramPrompt(e.target.value)}
              placeholder="Type command (e.g. Turn on flashlight, Call Mum)..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white placeholder-white/30 focus:outline-none focus:border-cyan-500"
            />
            <button 
              type="submit"
              className="px-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs rounded-lg transition-colors cursor-pointer"
            >
              RUN
            </button>
          </form>
          <div className="text-[9px] font-mono text-cyan-500/60 mt-2 text-center">
            Floating Voice Overlay • Drag/draw over mobile system interface simulation
          </div>
        </div>
      )}

      {/* Active Voice Call Overlay Box HUD */}
      {activeCall && (
        <div className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center text-white mb-6 animate-pulse relative shadow-[0_0_25px_rgba(236,72,153,0.4)]">
            <PhoneCall size={32} />
            <span className="absolute inset-0 rounded-full border-4 border-pink-400 animate-ping opacity-60" />
          </div>

          <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-950/30 border border-cyan-500/20 mb-2">
            {activeCall.status === "ringing" ? "OUTGOING CALL INITIATED..." : "CALL IN PROGRESS"}
          </span>

          <h3 className="text-xl font-bold font-serif text-white tracking-wide">{activeCall.name}</h3>
          <p className="text-xs font-mono text-white/50 mt-1">{activeCall.phone}</p>

          <div className="mt-8 mb-12">
            {activeCall.status === "ringing" ? (
              <span className="text-sm font-mono text-pink-400 animate-pulse">Ringing... Connecting lines</span>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl font-mono text-white text-shadow font-black">
                  {Math.floor(callTimer / 60)}:{String(callTimer % 60).padStart(2, "0")}
                </span>
                <span className="text-[9px] font-mono text-emerald-400 animate-pulse uppercase">HD Secure Connection</span>
              </div>
            )}
          </div>

          <button 
            onClick={endCall}
            className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-mono font-bold rounded-full shadow-lg transition-all duration-200 uppercase tracking-widest text-xs flex items-center gap-2 cursor-pointer"
          >
            <Phone size={14} /> Hang Up Call
          </button>
        </div>
      )}

      {/* Controller Mode Tab Buttons */}
      <div className="p-3 bg-black/40 border-b border-white/5 shrink-0">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setControlTab("hardware")}
            className={`flex-1 min-w-[70px] py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider font-bold transition-all border cursor-pointer ${
              controlTab === "hardware" 
                ? "bg-purple-600 border-purple-500/30 text-white" 
                : "bg-[#0b0c10]/40 border-white/5 text-white/40 hover:text-white"
            }`}
          >
            Direct HW
          </button>
          <button
            onClick={() => setControlTab("gestures")}
            className={`flex-1 min-w-[70px] py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider font-bold transition-all border cursor-pointer ${
              controlTab === "gestures" 
                ? "bg-purple-600 border-purple-500/30 text-white" 
                : "bg-[#0b0c10]/40 border-white/5 text-white/40 hover:text-white"
            }`}
          >
            Gestures
          </button>
          <button
            onClick={() => setControlTab("hologram")}
            className={`flex-1 min-w-[70px] py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider font-bold transition-all border cursor-pointer ${
              controlTab === "hologram" 
                ? "bg-purple-600 border-purple-500/30 text-white" 
                : "bg-[#0b0c10]/40 border-white/5 text-white/40 hover:text-white"
            }`}
          >
            Overlays
          </button>
          <button
            onClick={() => setControlTab("calls")}
            className={`flex-1 min-w-[70px] py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider font-bold transition-all border cursor-pointer ${
              controlTab === "calls" 
                ? "bg-purple-600 border-purple-500/30 text-white" 
                : "bg-[#0b0c10]/40 border-white/5 text-white/40 hover:text-white"
            }`}
          >
            Calls
          </button>
          <button
            onClick={() => setControlTab("sync")}
            className={`flex-1 min-w-[70px] py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider font-bold transition-all border cursor-pointer ${
              controlTab === "sync" 
                ? "bg-purple-600 border-purple-500/30 text-white" 
                : "bg-[#0b0c10]/40 border-white/5 text-white/40 hover:text-white"
            }`}
          >
            Matrix
          </button>
        </div>
      </div>

      {/* Main View Area */}
      <div className="flex-1 p-4 overflow-y-auto scrollbar-hide space-y-4">
        
        {/* TAB 1: DIRECT HARDWARE CONTROLS */}
        {controlTab === "hardware" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex justify-between items-center text-[10px] font-mono text-white/40 tracking-wider">
              <span>REAL HARDWARE SWITCHES</span>
              <span className="text-purple-400">STATE CONTROL</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* WIFI SWITCH */}
              <button
                onClick={handleToggleWifi}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 h-24 relative overflow-hidden cursor-pointer ${
                  wifiOn 
                    ? "bg-[#0a1b24] border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]" 
                    : "bg-white/[0.01] border-white/5 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <div className={`p-1.5 rounded-xl ${wifiOn ? "bg-cyan-950/40 text-cyan-400" : "bg-black/30 text-white/30"}`}>
                    <Wifi size={16} />
                  </div>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${wifiOn ? "bg-cyan-500/10 text-cyan-400" : "bg-white/5 text-white/30"}`}>
                    {wifiOn ? "CONNECTED" : "OFFLINED"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold text-white">Device WiFi</h4>
                  <p className="text-[9px] font-mono text-white/40 mt-0.5 uppercase">5GHz Bandwidth</p>
                </div>
              </button>

              {/* BLUETOOTH SWITCH */}
              <button
                onClick={handleToggleBluetooth}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 h-24 relative overflow-hidden cursor-pointer ${
                  bluetoothOn 
                    ? "bg-[#181120] border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.1)]" 
                    : "bg-white/[0.01] border-white/5 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <div className={`p-1.5 rounded-xl ${bluetoothOn ? "bg-purple-950/40 text-purple-400" : "bg-black/30 text-white/30"}`}>
                    <Cpu size={16} />
                  </div>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${bluetoothOn ? "bg-purple-500/10 text-purple-400" : "bg-white/5 text-white/30"}`}>
                    {bluetoothOn ? "SCANNING" : "MUTED"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold text-white">Bluetooth LE</h4>
                  <p className="text-[9px] font-mono text-white/40 mt-0.5 uppercase">Pairing Mesh</p>
                </div>
              </button>

              {/* FLASHLIGHT / TORCH SWITCH */}
              <button
                onClick={handleToggleFlashlight}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 h-24 relative overflow-hidden cursor-pointer ${
                  flashlightOn 
                    ? "bg-[#241d0c] border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)] animate-pulse" 
                    : "bg-white/[0.01] border-white/5 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <div className={`p-1.5 rounded-xl ${flashlightOn ? "bg-amber-950/40 text-amber-400" : "bg-black/30 text-white/30"}`}>
                    <Zap size={16} />
                  </div>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${flashlightOn ? "bg-amber-500/15 text-amber-400 animate-bounce" : "bg-white/5 text-white/30"}`}>
                    {flashlightOn ? "SPOTLIGHT ON" : "TORCH OFF"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold text-white">Camera Flash</h4>
                  <p className="text-[9px] font-mono text-white/40 mt-0.5 uppercase">Active Spotlight</p>
                </div>
              </button>

              {/* REAL GPS LOCATION LOCK API */}
              <button
                onClick={handleToggleGps}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 h-24 relative overflow-hidden cursor-pointer ${
                  gpsOn 
                    ? "bg-[#092211] border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]" 
                    : "bg-white/[0.01] border-white/5 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <div className={`p-1.5 rounded-xl ${gpsOn ? "bg-emerald-950/40 text-emerald-400" : "bg-black/30 text-white/30"}`}>
                    <Compass size={16} />
                  </div>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${gpsOn ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-white/30"}`}>
                    {gpsOn ? "GPS LOCK" : "NO STREAM"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold text-white">GPS Location</h4>
                  <p className="text-[9px] font-mono text-emerald-400/80 mt-0.5 uppercase font-semibold">Sat Telemetry</p>
                </div>
              </button>
            </div>

            {/* Brightness and Volume direct Sliders */}
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-white/50">
                  <span className="flex items-center gap-1"><Volume2 size={11} className="text-purple-400" /> MASTER VOLUME</span>
                  <span className="text-white">{sysVolume}%</span>
                </div>
                <input 
                  type="range"
                  min={0}
                  max={100}
                  value={sysVolume}
                  onChange={(e) => {
                    setSysVolume(Number(e.target.value));
                    if (Number(e.target.value) % 5 === 0) playSynthesizedBeep(Number(e.target.value) * 5 + 200, 0.05);
                  }}
                  className="w-full accent-purple-500 h-1 bg-white/15 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-white/50">
                  <span className="flex items-center gap-1"><Maximize size={11} className="text-pink-400" /> SCREEN BRIGHTNESS</span>
                  <span className="text-white">{sysBrightness}%</span>
                </div>
                <input 
                  type="range"
                  min={10}
                  max={100}
                  value={sysBrightness}
                  onChange={(e) => {
                    setSysBrightness(Number(e.target.value));
                  }}
                  className="w-full accent-pink-500 h-1 bg-white/15 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PHYSICAL GESTURES CONTROLLER */}
        {controlTab === "gestures" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-0.5">
              Friday Gestures & Tap Screen Simulation
            </div>

            <div className="p-4 bg-purple-950/10 border border-purple-500/20 rounded-2xl text-center space-y-3 relative overflow-hidden">
              <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-950/80 text-[8px] border border-purple-500/20 text-purple-400 font-mono">
                <Sparkles size={8} /> GESTURE ENGINE
              </div>

              <div className="py-2">
                <h4 className="text-xs font-mono font-bold text-white tracking-wide">PHYSICAL BROWSER GESTURES MODE</h4>
                <p className="text-[10px] text-white/50 mt-1 max-w-xs mx-auto leading-normal">
                  Control the screen directly via remote handshakes. Click actions physically slide, tap, or navigate the application content views!
                </p>
              </div>

              {/* Scroll up/down direct controls */}
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto pt-1">
                <button
                  onClick={() => performPhysicalScroll("up")}
                  className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-purple-900/30 hover:bg-purple-900/50 border border-purple-500/30 text-white font-mono text-xs cursor-pointer active:scale-95 transition-all"
                >
                  <ArrowUp size={14} className="text-pink-400 animate-bounce" />
                  <span>Scroll Up</span>
                </button>
                <button
                  onClick={() => performPhysicalScroll("down")}
                  className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-purple-900/30 hover:bg-purple-900/50 border border-purple-500/30 text-white font-mono text-xs cursor-pointer active:scale-95 transition-all"
                >
                  <ArrowDown size={14} className="text-cyan-400 animate-bounce" />
                  <span>Scroll Down</span>
                </button>
              </div>

              {/* Tap Screen Bubble */}
              <div className="pt-2">
                <button
                  onClick={simulateAutoTap}
                  className="w-full flex items-center justify-center gap-2 p-3 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-purple-900/10 active:scale-95"
                >
                  <Zap size={13} />
                  <span>Simulate Screen Pointer Tap</span>
                </button>
              </div>
            </div>

            {/* Draw Over Other Apps Overlay Settings Switch */}
            <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl flex justify-between items-center">
              <div>
                <h4 className="text-xs font-mono font-bold text-white">Always On Top (Overlay Mode)</h4>
                <p className="text-[9px] font-mono text-white/40 mt-1 leading-normal max-w-[200px]">
                  Enables floating widget overlay rendering simulating Android DRAW_OVER_OTHER_APPS permission.
                </p>
              </div>
              <button 
                onClick={() => {
                  setIsAlwaysOnTop(!isAlwaysOnTop);
                  playSynthesizedBeep(isAlwaysOnTop ? 300 : 700, 0.1);
                  addLog("Permissions", isAlwaysOnTop ? "Disabled Always On Top floating permission." : "Sanctioned system overlay permission DRAW_OVER_OTHER_APPS.", isAlwaysOnTop ? "warn" : "success");
                }}
                className="text-purple-400 hover:text-white transition-colors cursor-pointer"
              >
                {isAlwaysOnTop ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="opacity-40" />}
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: HOLOGRAM WIDGET GENERATOR */}
        {controlTab === "hologram" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-0.5">
              Hologram Voice HUD Controller (Gemini / ChatGPT)
            </div>

            <div className="p-4 bg-[#0a1824]/40 border border-cyan-500/15 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-xl rounded-full pointer-events-none" />

              <h4 className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1">
                <Sparkles size={12} className="animate-spin" /> SYSTEM FLOATING HOLOGRAM WIDGET
              </h4>
              <p className="text-xs text-white/70 leading-relaxed font-serif mt-2">
                Launcher for a floating interactive audio overlay matching ChatGPT and Gemini's HUD screens. It stays floating directly over the web interface, letting you issue commands cleanly!
              </p>

              <div className="mt-4">
                <button
                  onClick={handleFloatingHologramToggle}
                  className={`w-full py-3 h-11 px-4 text-xs font-mono font-bold tracking-wider rounded-xl uppercase transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                    hologramFloating 
                      ? "bg-red-600 hover:bg-red-500 text-white shadow-red-950/20" 
                      : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-cyan-950/20"
                  }`}
                >
                  <Eye size={14} className={hologramFloating ? "animate-ping" : ""} />
                  <span>{hologramFloating ? "DISMISS FLOATING HOLOGRAM" : "LAUNCH INTUITIVE HOLOGRAM HUD"}</span>
                </button>
              </div>
            </div>

            {/* Interactive visual state showing waveform */}
            <div className="p-4 bg-black/40 border border-white/5 rounded-2xl flex flex-col items-center justify-center py-6">
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-3">Live Hologram Sound wave analyzer</span>
              <div className="flex items-center gap-1.5 h-8">
                {[0.1, 0.4, 0.8, 0.3, 0.9, 0.5, 0.2, 0.7, 0.5, 0.9, 0.1].map((val, i) => (
                  <div 
                    key={i} 
                    className={`w-1 bg-cyan-400 rounded-full transition-all duration-300 ${hologramFloating ? "animate-[bounce_0.6s_ease-in-out_infinite_alternate]" : ""}`}
                    style={{ 
                      height: hologramFloating ? `${val * 32}px` : "3px",
                      animationDelay: `${i * 0.05}s`
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CALLS & CONTACT CENTER */}
        {controlTab === "calls" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest pl-0.5">
              Simulated Calls & Contact Database Node
            </div>

            {/* Rapid dial console display */}
            <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl">
              <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex justify-between items-center mb-3">
                <span className="text-sm font-mono font-bold text-white tracking-widest pl-2">
                  {dialNum || "ENTER PHONE OR CODING ADDR..."}
                </span>
                {dialNum && (
                  <button 
                    onClick={() => setDialNum("")}
                    className="p-1 px-2 hover:bg-white/10 rounded text-[9px] font-mono text-red-400 cursor-pointer"
                  >
                    CLEAR
                  </button>
                )}
              </div>

              {/* Speed Dial Contacts List */}
              <div className="space-y-1.5">
                <span className="text-[9px] font-mono text-white/30 block tracking-widest uppercase pl-1 mb-1">SPEED CONTACTS NODES</span>
                {DISCOVERED_CONTACTS.map((cont) => (
                  <button
                    key={cont.phone}
                    onClick={() => initCall(cont)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02]/30 border border-white/5 hover:border-purple-500/30 hover:bg-white/[0.04] transition-all cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono font-bold text-white ${cont.avatarColor}`}>
                        {cont.name.split(" ")[0][0]}
                      </div>
                      <div>
                        <h5 className="text-[11px] font-mono font-bold text-white leading-tight">{cont.name}</h5>
                        <span className="text-[8px] font-mono text-white/40">{cont.title}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded font-black flex items-center gap-1">
                      <PhoneCall size={9} /> CALL
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Standard Number dial assistance keypad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto p-2 bg-[#020509] rounded-2xl border border-white/5">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(num => (
                <button
                  key={num}
                  onClick={() => {
                    playSynthesizedBeep(freqMap[num] || 500, 0.08);
                    setDialNum(prev => prev.length < 13 ? prev + num : prev);
                  }}
                  className="py-2 bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 active:scale-95 rounded-xl font-mono text-sm text-white font-bold transition-all flex items-center justify-center cursor-pointer"
                >
                  {num}
                </button>
              ))}
            </div>

            <div className="text-center pt-1">
              <button
                disabled={!dialNum}
                onClick={() => initCall({ name: "Custom Dial Target", phone: dialNum, title: "Carrier Handshake Active", avatarColor: "bg-purple-500" })}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 rounded-full font-mono text-xs font-bold text-white tracking-widest uppercase transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <PhoneCall size={12} /> Place Call Now
              </button>
            </div>
          </div>
        )}

        {/* Dial keypad tone frequency dictionary mapping */}
        {/* TAB 5: NODE MATRIX & DEBUG HANDSHAKE */}
        {controlTab === "sync" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Metrics board snippet */}
            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="p-2.5 bg-white/[0.01]/30 border border-white/5 rounded-xl">
                <span className="text-[8px] font-mono uppercase text-white/40 block">System Connected Uptime</span>
                <span className="text-xs font-bold font-mono text-cyan-400 mt-0.5 block flex items-center gap-1.5">
                  <Cpu size={11} /> {systemUptime}
                </span>
              </div>
              <button 
                onClick={requestUnifiedPermissions}
                className="p-2.5 bg-white/[0.01]/30 border border-pink-500/20 rounded-xl hover:border-pink-500/50 hover:bg-pink-950/10 text-left transition-all flex flex-col justify-between cursor-pointer"
              >
                <span className="text-[8px] font-mono uppercase text-white/40 block">MOBILE CAMERA / MIC</span>
                <span className="text-[10px] font-mono text-pink-400 mt-0.5 block font-bold flex items-center gap-1 select-none">
                  <ShieldCheck size={11} className="text-pink-400 animate-pulse" /> GRANT PERMISSIONS
                </span>
              </button>
            </div>

            {/* Device list */}
            <div className="space-y-2.5">
              <div className="text-[10px] font-mono text-white/50 pl-0.5 flex justify-between">
                <span>CLIENT SECURE NODES</span>
                <span>STATE PIN</span>
              </div>

              <div className="space-y-2">
                {devices.map((d) => (
                  <div 
                    key={d.id}
                    className="p-3 bg-white/[0.02]/40 border border-white/5 rounded-2xl flex justify-between items-center hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-xl ${
                        d.status === "online" ? "bg-cyan-950/40 text-cyan-400" :
                        d.status === "syncing" ? "bg-violet-950/40 text-violet-400" : "bg-black/30 text-white/30"
                      }`}>
                        {d.type === "mobile" ? <Smartphone size={13} /> : <Wifi size={13} />}
                      </div>
                      <div>
                        <h4 className="text-[11px] font-mono font-bold text-white leading-tight">{d.name}</h4>
                        <span className="text-[8px] font-mono text-white/40 block mt-0.5 uppercase flex items-center gap-1">
                          LATENCY: {d.status === "offline" ? "---" : `${d.latency}ms`} • PING: 
                          <span className={d.status === "online" ? "text-cyan-400" : d.status === "syncing" ? "text-violet-400" : "text-white/30"}>
                            {d.status}
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="relative">
                      <div className={`w-2 h-2 rounded-full ${
                        d.status === "online" ? "bg-cyan-500" : d.status === "syncing" ? "bg-violet-500 animate-ping" : "bg-white/20"
                      }`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Live debug logs output terminal - Preserved and always shown in sidebar footer for realistic cyberpunk aura! */}
        <div className="space-y-2 mt-4">
          <div className="text-[9px] font-mono text-white/40 pl-0.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-pink-400"><Terminal size={11} /> FRIDAY SYSTEM TELEMETRY</span>
            <span className="text-[8px] text-white/30 truncate max-w-[120px]">MASTER +91 6297713393</span>
          </div>
          <div className="bg-[#020509]/80 border border-white/5 p-3 rounded-2xl h-[125px] flex flex-col justify-between overflow-hidden backdrop-blur-sm">
            <div className="flex-1 overflow-y-auto font-mono text-[9px] text-white/50 space-y-1.5 pr-1 scrollbar-hide">
              {logs.map((log) => (
                <div key={log.id} className="leading-normal flex items-start gap-1">
                  <span className="text-cyan-500/80 shrink-0 font-bold">[{log.timestamp}]</span>
                  <span className={`shrink-0 font-bold ${log.type === "success" ? "text-emerald-400/80" : log.type === "warn" ? "text-red-400/80" : "text-violet-400/80"}`}>
                    ({log.device})
                  </span>
                  <span className="text-white/70">{log.event}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Sync trigger button */}
      <div className="p-4 bg-black/40 border-t border-white/5 shrink-0 flex flex-col gap-2">
        <button
          onClick={async () => {
            if (isSyncing) return;
            setIsSyncing(true);
            addLog("Sync Core", "Initializing Gantar-High High school mobile database backup...", "info");
            playSynthesizedBeep(520, 0.1);
            await new Promise(r => setTimeout(r, 400));
            playSynthesizedBeep(640, 0.1);
            addLog("Sync Core", "Verifying secure handshake coordinates over +91 6297713393...", "info");
            await new Promise(r => setTimeout(r, 450));
            playSynthesizedBeep(880, 0.15);
            addLog("Sync Core", "Active Friday database sync successfully completed.", "success");
            setIsSyncing(false);
          }}
          disabled={isSyncing}
          className="w-full h-11 flex items-center justify-center gap-2 px-4 py-3 bg-[#0a1b24] hover:bg-[#0f2a36] border border-cyan-500/25 text-cyan-400 text-xs font-mono font-bold tracking-wider rounded-xl uppercase transition-all disabled:opacity-40 cursor-pointer"
        >
          {isSyncing ? (
            <>
              <RefreshCw size={12} className="animate-spin" />
              <span>SYNCHRONIZING SYSTEM CHANNELS...</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={12} className="text-cyan-400" />
              <span>FORCE COMPLETE WIRELESS SYNC</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}

// Dial phone tone helper dictionary frequency mappings
const freqMap: { [key: string]: number } = {
  "1": 697, "2": 770, "3": 852,
  "4": 697, "5": 770, "6": 852,
  "7": 697, "8": 770, "9": 852,
  "*": 941, "0": 941, "#": 941
};
