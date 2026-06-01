import React, { useState } from "react";
import { Gamepad2, Compass, Shield, Flame, Play, Volume2, Sparkles, AlertTriangle } from "lucide-react";
import { getFridayResponse, getFridayAudio } from "../services/geminiService";
import { playPCM } from "../utils/audioUtils";

interface GamerWingmateProps {
  onAddMessage: (sender: "user" | "zoya", text: string) => void;
  personality: string;
}

interface GameMapGuide {
  name: string;
  guide: string;
  tip: string;
}

const GAME_METADATA: { 
  [game: string]: { 
    iconColors: string;
    maps: GameMapGuide[];
    roastPrompts: string[]; 
  } 
} = {
  Valorant: {
    iconColors: "text-red-500",
    maps: [
      { name: "Bind", guide: "Watch Hookah & Short A entry controls.", tip: "Soumyo, please don't rush Hookah without a flash, it's literally a free headshot for their Chamber." },
      { name: "Ascent", guide: "Middle link checks & B-site retakes.", tip: "Hold your crosshair elevation steady. You're aiming at the foot collider again, master." },
      { name: "Haven", guide: "A-long operator lanes & garage locks.", tip: "If I see you push C-long with just a Classic pistol one more time, I will disable your mouse drivers!" }
    ],
    roastPrompts: [
      "Friday, roast my Valorant aiming skills and agent choices sharply in a short sassy voice message.",
      "Friday, playfully mock how I always throw rounds in Valorant thinking I'm TenZ.",
      "Friday, comment on my terrible spray controls and gaming posture."
    ]
  },
  BGMI: {
    iconColors: "text-amber-500",
    maps: [
      { name: "Erangel", guide: "Pochinki survival & military bridge camps.", tip: "Land safely! Pochinki is not a 5-star resort where you can lag in peace, Soumyo." },
      { name: "Sanhok", guide: "Dense forest cover & third-party alerts.", tip: "Snake warning! Keep your eyes peeled on the grass textures, the bushes literally hold a whole squad." },
      { name: "Miramar", guide: "Sniper visual ridges & desert rotations.", tip: "No engine vehicle means you're walking in open dunes. That's called feeding, not gaming." }
    ],
    roastPrompts: [
      "Friday, give a witty, dramatic Hindi response mocking my BGMI matches and chicken dinners.",
      "Friday, roast my terrible driving skills in Erangel matches.",
      "Friday, mock how I scream 'Bhai, reload par hai!' everytime I get knocked down."
    ]
  },
  Minecraft: {
    iconColors: "text-emerald-500",
    maps: [
      { name: "Overworld", guide: "Iron progression & village trading setups.", tip: "Your dirt house design has zero aesthetic value, Soumyo. At least pair the wood blocks!" },
      { name: "Nether", guide: "Lava navigation & fortress speedruns.", tip: "Falling into lava is not a speedrun technique. Carry some fire resistance potions, you elite coder." },
      { name: "End City", guide: "Ender dragon battles & Elytra flights.", tip: "Don't choke your water bucket clutch again. It's embarrassing to watch." }
    ],
    roastPrompts: [
      "Friday, roast my block placement and survival skills in Minecraft playfully.",
      "Friday, make a sarcastic remark about my blocky dirty house builds.",
      "Friday, tease me about getting blown up by a silent Creeper."
    ]
  },
  "CS:GO 2": {
    iconColors: "text-cyan-500",
    maps: [
      { name: "Mirage", guide: "A-palace visual locks & mid smokes.", tip: "Rushing B in a linear line? Very original. Why don't you try learning actual smoke placements?" },
      { name: "Dust II", guide: "Long A entry clashes & tunnel checks.", tip: "Don't peek double doors if the opponent Oper is already holding the pixel gap." },
      { name: "Inferno", guide: "Banana lane control & execution utility.", tip: "Your flashy blind utilities are mostly blinding your own squad members, ugh." }
    ],
    roastPrompts: [
      "Friday, write a short, sharp gamer roast about my CS2 matches.",
      "Friday, make a snappy Hinglish joke about my negative K/D ratio.",
      "Friday, roast my weapon spray control which looks like modern abstract painting."
    ]
  }
};

export default function GamerWingmate({ onAddMessage, personality }: GamerWingmateProps) {
  const [selectedGame, setSelectedGame] = useState<string>("Valorant");
  const [selectedMapIdx, setSelectedMapIdx] = useState<number>(0);
  const [buddyMood, setBuddyMood] = useState<"coach" | "backseat" | "cheerleader">("backseat");
  const [isGeneratingRoast, setIsGeneratingRoast] = useState(false);

  const selectedMetadata = GAME_METADATA[selectedGame];
  const activeMap = selectedMetadata.maps[selectedMapIdx] || selectedMetadata.maps[0];

  const triggerLiveAimRoast = async () => {
    if (isGeneratingRoast) return;
    setIsGeneratingRoast(true);

    try {
      // Pick a raw hilarious roast instruction based on the game
      const randIdx = Math.floor(Math.random() * selectedMetadata.roastPrompts.length);
      const promptText = selectedMetadata.roastPrompts[randIdx];

      // Add a user text query so it shows up in chat log
      onAddMessage("user", `Friday, analyze my ${selectedGame} stats & roast me! 🎮`);

      // Request chat response from Gemini with contextual gamer overlays
      const fullPrompt = `${promptText} (Context: User is playing ${selectedGame} on map ${activeMap.name} under ${buddyMood} mode. Mention these key tags playfully. Respond in Roman Hindi hinglish, keep it under 35 words)`;
      
      const responseText = await getFridayResponse(fullPrompt, [
        { sender: "user", text: "Friday, are you ready to critique my gaming?" },
        { sender: "zoya", text: "Ready? Bhai, I was born ready. Get ready to cry over your low ratings, Soumyo!" }
      ]);
      
      onAddMessage("zoya", responseText);

      // Synthesize audio
      const audioBase64 = await getFridayAudio(responseText);
      if (audioBase64) {
        await playPCM(audioBase64);
      }
    } catch (err) {
      console.error("Gamer wingmate voice generation failed:", err);
    } finally {
      setIsGeneratingRoast(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#03070b] border border-white/5 rounded-3xl overflow-hidden font-sans">
      
      {/* Game Selector Tab Line */}
      <div className="flex bg-black/50 p-2 border-b border-white/5 shrink-0 overflow-x-auto scrollbar-hide gap-1.5">
        {Object.keys(GAME_METADATA).map((game) => (
          <button
            key={game}
            onClick={() => {
              setSelectedGame(game);
              setSelectedMapIdx(0);
            }}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-wider font-bold transition-all shrink-0 cursor-pointer
              ${selectedGame === game 
                ? "bg-gradient-to-tr from-[#3b0c36] to-[#12081d] border border-pink-500/30 text-white shadow" 
                : "text-white/40 border border-transparent hover:text-white/70"
              }
            `}
          >
            <Gamepad2 size={12} className={GAME_METADATA[game].iconColors} />
            {game}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 overflow-y-auto scrollbar-hide space-y-4">
        
        {/* Dynamic Partner Mood Status */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-violet-600 flex items-center justify-center font-bold text-shadow text-xs">
                Z
              </div>
              <span className="absolute bottom-[-1px] right-[-1px] w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-emerald-200 animate-ping" />
              </span>
            </div>
            <div>
              <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest">CO-PILOT MOOD</div>
              <span className="text-[11px] font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-violet-200">
                {buddyMood === "coach" ? "🎓 Hardcore Esports Coach" : buddyMood === "backseat" ? "🔥 Sassy Backseat Gamer" : "📣 Ultra Hype cheerleader"}
              </span>
            </div>
          </div>
          
          <select 
            value={buddyMood}
            onChange={(e) => setBuddyMood(e.target.value as any)}
            className="bg-[#050b10] border border-white/10 rounded-lg p-1 text-[9px] font-mono text-cyan-300 outline-none cursor-pointer focus:border-cyan-500"
          >
            <option value="backseat">Backseat</option>
            <option value="coach">Esports Coach</option>
            <option value="cheerleader">Cheerleader</option>
          </select>
        </div>

        {/* Tactical Map selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-white/50 pl-1">
            <span className="flex items-center gap-1.5"><Compass size={12} className="text-cyan-400" /> SELECT ARENA MAP</span>
            <span className="text-[10px] text-cyan-400 font-bold">{activeMap.name} LOCK</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {selectedMetadata.maps.map((m, idx) => (
              <button
                key={m.name}
                onClick={() => setSelectedMapIdx(idx)}
                className={`py-2 px-2 rounded-xl text-[10px] font-mono transition-all uppercase border cursor-pointer ${
                  selectedMapIdx === idx 
                    ? "bg-cyan-950/20 border-cyan-400/40 text-cyan-200 font-bold" 
                    : "bg-black/40 border-white/5 text-white/50 hover:bg-black/60 hover:text-white"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {/* Live strategic advices block */}
        <div className="space-y-2 pt-2">
          <div className="p-3.5 bg-[#040c12] border border-cyan-500/15 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/[0.015] rounded-bl-full pointer-events-none" />
            <h4 className="text-[10px] font-mono font-bold text-cyan-400 tracking-wider flex items-center gap-1.5 mb-2 uppercase">
              <Shield size={12} /> Arena Guide: {activeMap.name}
            </h4>
            <p className="text-[11px] text-white/70 leading-relaxed font-serif">
              {activeMap.guide}
            </p>
          </div>

          <div className="p-3.5 bg-[#12050f] border border-pink-500/15 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/[0.015] rounded-bl-full pointer-events-none" />
            <h4 className="text-[10px] font-mono font-bold text-pink-400 tracking-wider flex items-center gap-1.5 mb-2 uppercase">
              <AlertTriangle size={12} /> Friday Co-Pilot Live tip
            </h4>
            <p className="text-[11px] text-pink-100/80 italic leading-relaxed font-serif">
              "{activeMap.tip}"
            </p>
          </div>
        </div>

      </div>

      {/* Aim Roast bottom bar */}
      <div className="p-4 bg-black/40 border-t border-white/5 shrink-0 flex flex-col gap-2">
        <button
          onClick={triggerLiveAimRoast}
          disabled={isGeneratingRoast}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-tr from-[#9c27b0] to-[#e91e63] hover:scale-[1.02] text-white text-xs font-mono font-bold tracking-wider rounded-xl uppercase transition-all shadow-[0_4px_20px_rgba(233,30,99,0.3)] disabled:opacity-45 cursor-pointer"
        >
          {isGeneratingRoast ? (
            <>
              <Sparkles size={13} className="animate-spin" />
              <span>Analyzing Posture & Strategy...</span>
            </>
          ) : (
            <>
              <Volume2 size={13} className="animate-pulse" />
              <span>TRIGGER AIM ROAST (SPEAK LOUD)</span>
            </>
          )}
        </button>
        <span className="text-[8px] font-mono text-center text-white/30 uppercase tracking-widest leading-relaxed">
          Friday reads your current settings to deliver custom-voiced tactical roasts
        </span>
      </div>

    </div>
  );
}
