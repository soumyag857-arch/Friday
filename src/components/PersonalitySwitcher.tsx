import React, { useState } from "react";
import { Sparkles, Flame, Cpu, Gamepad2, Stars, Volume2 } from "lucide-react";
import { FridayPersonality, PersonaDetails } from "../types";
import { getFridayAudio } from "../services/geminiService";
import { playPCM } from "../utils/audioUtils";

interface PersonalitySwitcherProps {
  currentPersonality: FridayPersonality;
  onChangePersonality: (newPers: FridayPersonality) => void;
}

export const PERSONALITY_PRESETS: { [key in FridayPersonality]: PersonaDetails } = {
  sassy: {
    id: "sassy",
    name: "Sassy Wingmate",
    tagline: "Witty & Nakhrewali Mate",
    accentClass: "from-pink-500 via-fuchsia-500 to-violet-600",
    accentGlow: "shadow-[0_0_20px_rgba(236,72,153,0.4)]",
    visualizerColor: "#ec4899",
    description: "Mix of intelligence (mature), witty remarks (tej), and fun Hinglish roasts about your routine.",
    samplePhrase: "Bhai, focus kar lo! Design is nice, but your sleeping postures need urgent debugging.",
    avatarIcon: "Flame"
  },
  hacker: {
    id: "hacker",
    name: "Cyber-Coder Elite",
    tagline: "Futuristic Core Protocol",
    accentClass: "from-cyan-500 via-blue-500 to-emerald-500",
    accentGlow: "shadow-[0_0_20px_rgba(6,182,212,0.4)]",
    visualizerColor: "#22d3ee",
    description: "Ultra-intelligent, elite system expert speaking in futuristic cybernetic jargon and computing puns.",
    samplePhrase: "Handshake verified. Exchanging telemetry packets. All matrix stacks fully optimized, Creator.",
    avatarIcon: "Cpu"
  },
  gamer: {
    id: "gamer",
    name: "Esports Wingman",
    tagline: "Ultimate Co-Pilot",
    accentClass: "from-amber-500 via-orange-500 to-yellow-400",
    accentGlow: "shadow-[0_0_20px_rgba(245,158,11,0.4)]",
    visualizerColor: "#f59e0b",
    description: "High-energy esports shooter buddy loaded with competitive slangs (GG WP, clutch, lagging in real life).",
    samplePhrase: "Bhai, what aim is that? Let's hold long A and clutch. Don't choke round-15!",
    avatarIcon: "Gamepad2"
  },
  bollywood: {
    id: "bollywood",
    name: "Bollywood Drama Queen",
    tagline: "Theatrical Indian Diva",
    accentClass: "from-rose-500 via-red-600 to-orange-400",
    accentGlow: "shadow-[0_0_20px_rgba(244,63,94,0.4)]",
    visualizerColor: "#f43f5e",
    description: "Comical, grand Indian drama queen bursting with iconic direct dialogue tags and theatrical expressions.",
    samplePhrase: "Hey bhagwan! Tumne toh dimaag kharab kar diya, Soumyo. Picture abhi baaki hai!",
    avatarIcon: "Stars"
  }
};

export default function PersonalitySwitcher({ currentPersonality, onChangePersonality }: PersonalitySwitcherProps) {
  const [isPlayingSample, setIsPlayingSample] = useState<string | null>(null);

  const handleSelect = async (persId: FridayPersonality) => {
    onChangePersonality(persId);
    
    // Play verbal greeting demonstrating personality shift immediately!
    if (isPlayingSample) return;
    setIsPlayingSample(persId);

    const targetPersona = PERSONALITY_PRESETS[persId];
    try {
      const respAudio = await getFridayAudio(`Hey Soumyo, I am now in your ${targetPersona.name} mode. ${targetPersona.samplePhrase}`);
      if (respAudio) {
        await playPCM(respAudio);
      }
    } catch (e) {
      console.error("Vocal shift demo trigger failed", e);
    } finally {
      setIsPlayingSample(null);
    }
  };

  const getIcon = (iconName: string, activeColor: string) => {
    const c = `size-4 ${activeColor}`;
    if (iconName === "Flame") return <Flame className={c} />;
    if (iconName === "Cpu") return <Cpu className={c} />;
    if (iconName === "Gamepad2") return <Gamepad2 className={c} />;
    return <Stars className={c} />;
  };

  return (
    <div className="flex flex-col h-full bg-[#03070b] border border-white/5 rounded-3xl overflow-hidden font-sans">
      
      {/* Title head */}
      <div className="flex items-center gap-2 p-4 bg-black/40 border-b border-white/5 shrink-0">
        <Sparkles className="text-violet-400 size-4 animate-pulse" />
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">Select Neo-Personality Deck</span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto scrollbar-hide space-y-3.5">
        
        <p className="text-[11px] font-serif text-white/50 leading-relaxed italic pl-0.5">
          "Mutating active behavioral matrices dynamically redirects my neural dialog instructions and responsive visual styles."
        </p>

        <div className="space-y-2">
          {Object.entries(PERSONALITY_PRESETS).map(([id, p]) => {
            const isActive = currentPersonality === id;
            const isPlaying = isPlayingSample === id;

            return (
              <div
                key={id}
                onClick={() => handleSelect(id as FridayPersonality)}
                className={`
                  p-3 rounded-2xl bg-white/[0.02]/20 border relative overflow-hidden transition-all duration-300 cursor-pointer flex justify-between items-center group
                  ${isActive 
                    ? `border-white/20 bg-white/[0.03] ${p.accentGlow}` 
                    : "border-white/5 hover:border-white/12 hover:bg-white/[0.015]"
                  }
                `}
              >
                {/* Active Accent Light bar on side */}
                {isActive && (
                  <div className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${p.accentClass}`} />
                )}

                <div className="flex items-start gap-3">
                  <div className={`p-2.5 rounded-xl ${
                    isActive 
                      ? "bg-white/10 text-white" 
                      : "bg-black/30 text-white/40 group-hover:text-white/60"
                  } transition-colors`}>
                    {getIcon(p.avatarIcon, isActive ? `text-transparent bg-clip-text bg-gradient-to-tr ${p.accentClass}` : "text-white/40")}
                  </div>

                  <div className="space-y-0.5">
                    <h3 className="text-[11px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5 leading-normal">
                      {p.name}
                      {isActive && (
                        <span className="text-[8px] font-mono px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">ACTIVE</span>
                      )}
                    </h3>
                    <div className="text-[9px] font-mono text-white/40">{p.tagline}</div>
                    <p className="text-[10px] text-white/60 leading-normal font-serif pt-1 max-w-[190px]">{p.description}</p>
                  </div>
                </div>

                <button 
                  disabled={isPlaying}
                  className={`p-2 rounded-xl border shrink-0 transition-colors ${
                    isPlaying 
                      ? "bg-pink-950/20 border-pink-500/50 text-pink-400 animate-pulse" 
                      : isActive 
                        ? "bg-white/5 border-white/10 text-white/70 hover:bg-white/10" 
                        : "bg-black/40 border-transparent text-white/20 group-hover:text-white/40"
                  }`}
                  title="Demo Voice Speech"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(id as FridayPersonality);
                  }}
                >
                  <Volume2 size={12} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Footer advice */}
      <div className="p-3 bg-black/40 border-t border-white/5 text-center shrink-0">
        <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">
          Voice Handshakes undergo credential mutation instantly
        </span>
      </div>

    </div>
  );
}
