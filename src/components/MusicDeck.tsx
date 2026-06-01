import React, { useState, useEffect } from "react";
import { 
  Play, Pause, Square, SkipForward, SkipBack, Music, Volume2, VolumeX, 
  Disc, Radio, Sliders, Heart
} from "lucide-react";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  genre: "Arijit Singh Hits" | "Yo Yo Honey Singh";
  url: string;
  duration: string;
  color: string;
  textColor: string;
  glowColor: string;
}

export const TRACK_LIST: MusicTrack[] = [
  {
    id: "track_1",
    title: "Kesariya (From 'Brahmastra')",
    artist: "Arijit Singh, Pritam",
    genre: "Arijit Singh Hits",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12",
    color: "from-orange-500 to-yellow-500",
    textColor: "text-amber-400",
    glowColor: "shadow-orange-500/30",
  },
  {
    id: "track_2",
    title: "Tum Hi Ho (From 'Aashiqui 2')",
    artist: "Arijit Singh, Mithoon",
    genre: "Arijit Singh Hits",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "5:22",
    color: "from-rose-500 to-amber-500",
    textColor: "text-rose-400",
    glowColor: "shadow-rose-500/30",
  },
  {
    id: "track_3",
    title: "Channa Mereya",
    artist: "Arijit Singh",
    genre: "Arijit Singh Hits",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44",
    color: "from-red-500 via-rose-600 to-orange-500",
    textColor: "text-rose-300",
    glowColor: "shadow-rose-600/30",
  },
  {
    id: "track_4",
    title: "Heeriye (feat. Arijit Singh)",
    artist: "Jasleen Royal, Arijit Singh",
    genre: "Arijit Singh Hits",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    duration: "4:05",
    color: "from-rose-400 to-indigo-500",
    textColor: "text-pink-300",
    glowColor: "shadow-rose-400/30",
  },
  {
    id: "track_5",
    title: "Blue Eyes",
    artist: "Yo Yo Honey Singh",
    genre: "Yo Yo Honey Singh",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    duration: "5:38",
    color: "from-cyan-500 to-blue-600",
    textColor: "text-cyan-400",
    glowColor: "shadow-cyan-500/30",
  },
  {
    id: "track_6",
    title: "Desi Kalakaar",
    artist: "Yo Yo Honey Singh",
    genre: "Yo Yo Honey Singh",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    duration: "5:02",
    color: "from-amber-500 to-yellow-600",
    textColor: "text-amber-400",
    glowColor: "shadow-amber-500/30",
  },
  {
    id: "track_7",
    title: "Love Dose",
    artist: "Yo Yo Honey Singh",
    genre: "Yo Yo Honey Singh",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    duration: "7:05",
    color: "from-purple-500 to-indigo-600",
    textColor: "text-purple-400",
    glowColor: "shadow-purple-500/30",
  },
  {
    id: "track_8",
    title: "Dope Shope",
    artist: "Deep Money, Yo Yo Honey Singh",
    genre: "Yo Yo Honey Singh",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    duration: "4:48",
    color: "from-emerald-500 to-teal-600",
    textColor: "text-emerald-400",
    glowColor: "shadow-emerald-500/30",
  }
];

interface MusicDeckProps {
  isPlaying: boolean;
  musicVolume: number;
  currentTrackIndex: number;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onStopPlay?: () => void;
  onChangeVolume: (vol: number) => void;
  onSelectTrack: (index: number) => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeek: (time: number) => void;
}

export default function MusicDeck({
  isPlaying,
  musicVolume,
  currentTrackIndex,
  currentTime,
  duration,
  onTogglePlay,
  onStopPlay,
  onChangeVolume,
  onSelectTrack,
  onNextTrack,
  onPrevTrack,
  onSeek
}: MusicDeckProps) {
  const currentTrack = TRACK_LIST[currentTrackIndex] || TRACK_LIST[0];

  // Helper to format track time
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return "0:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const [localSeekValue, setLocalSeekValue] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  useEffect(() => {
    if (!isSeeking) {
      setLocalSeekValue(currentTime);
    }
  }, [currentTime, isSeeking]);

  return (
    <div id="friday-music-deck" className="flex flex-col h-full space-y-4">
      {/* Deck Header */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Radio size={16} className={`${isPlaying ? "text-pink-400 animate-pulse" : "text-white/40"}`} />
          <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-pink-400">AMBER-CORE AUDIO DECK</h2>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-pink-950/20 border border-pink-500/20 text-pink-400 text-[9px] font-mono select-none">
          <Disc size={10} className={`${isPlaying ? "animate-spin" : ""}`} />
          <span>REAL PLAYBACK v4</span>
        </div>
      </div>

      {/* Interactive Soundscape Player card */}
      <div className={`p-5 rounded-2xl bg-gradient-to-br ${currentTrack.color} relative overflow-hidden shadow-xl ${currentTrack.glowColor} transition-all duration-500 border border-white/10`}>
        {/* Holographic overlay grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:10px_10px] opacity-20 pointer-events-none" />
        
        {/* Rotating Abstract CD / Vinyl Disc */}
        <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full border border-white/15 flex items-center justify-center opacity-30 pointer-events-none">
          <div className="w-24 h-24 rounded-full border border-dashed border-white/20 flex items-center justify-center">
            <Disc size={40} className={`text-white ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: "6s" }} />
          </div>
        </div>

        {/* HUD Stats */}
        <div className="relative flex justify-between items-start mb-4">
          <div>
            <span className="text-[9px] font-mono tracking-widest text-white/75 bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm uppercase font-bold">
              {currentTrack.genre}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {isPlaying && (
              <div className="flex items-end gap-1 h-3.5 px-1.5 py-0.5 rounded bg-black/30 backdrop-blur-sm">
                <div className="w-0.5 bg-[#1ed760] h-2 rounded-full animate-[bounce_0.6s_ease-in-out_infinite_alternate]" />
                <div className="w-0.5 bg-[#1ed760] h-3.5 rounded-full animate-[bounce_0.8s_ease-in-out_infinite_alternate_0.1s]" />
                <div className="w-0.5 bg-[#1ed760] h-1 rounded-full animate-[bounce_0.7s_ease-in-out_infinite_alternate_0.2s]" />
                <div className="w-0.5 bg-[#1ed760] h-3 rounded-full animate-[bounce_0.5s_ease-in-out_infinite_alternate_0.3s]" />
              </div>
            )}
            <span className="text-[10px] font-mono text-white/70">
              VOL: {Math.round(musicVolume * 100)}%
            </span>
          </div>
        </div>

        {/* Track details */}
        <div className="relative mb-5">
          <h3 className="text-base font-bold font-serif text-white tracking-wide truncate leading-snug">
            {currentTrack.title}
          </h3>
          <p className="text-xs text-white/80 font-mono mt-1 font-medium truncate">
            {currentTrack.artist}
          </p>
        </div>

        {/* Seeker / Progress bar */}
        <div className="relative space-y-1.5 z-10">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={localSeekValue}
            onChange={(e) => {
              setIsSeeking(true);
              setLocalSeekValue(Number(e.target.value));
            }}
            onMouseUp={() => {
              setIsSeeking(false);
              onSeek(localSeekValue);
            }}
            onTouchEnd={() => {
              setIsSeeking(false);
              onSeek(localSeekValue);
            }}
            className="w-full accent-white h-1 bg-white/20 rounded-lg appearance-none cursor-pointer hover:bg-white/35 transition-all outline-none"
          />
          <div className="flex justify-between items-center text-[10px] font-mono text-white/50">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration || parseFloat(currentTrack.duration.split(":")[0]) * 60 + parseFloat(currentTrack.duration.split(":")[1]))}</span>
          </div>
        </div>

        {/* Interactive Controls Panel */}
        <div className="relative flex items-center justify-center gap-6 mt-3 px-2 z-10">
          <button
            onClick={onPrevTrack}
            className="p-2 rounded-full hover:bg-white/10 active:scale-95 text-white/95 transition-all cursor-pointer"
            title="Previous Track"
          >
            <SkipBack size={18} />
          </button>

          <button
            onClick={onTogglePlay}
            className="p-3 bg-white text-slate-900 rounded-full hover:scale-105 active:scale-95 shadow-md flex items-center justify-center transition-all cursor-pointer"
            title={isPlaying ? "Pause Track" : "Play Track"}
          >
            {isPlaying ? (
              <Pause size={18} className="fill-slate-900 text-slate-900" />
            ) : (
              <Play size={18} className="fill-slate-900 text-slate-900 ml-0.5" />
            )}
          </button>

          {/* DEDICATED STOP BUTTON */}
          <button
            onClick={onStopPlay}
            className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full hover:scale-105 active:scale-95 shadow-md flex items-center justify-center transition-all cursor-pointer"
            title="Stop & Reset Track"
          >
            <Square size={16} className="fill-white text-white" />
          </button>

          <button
            onClick={onNextTrack}
            className="p-2 rounded-full hover:bg-white/10 active:scale-95 text-white/95 transition-all cursor-pointer"
            title="Next Track"
          >
            <SkipForward size={18} />
          </button>
        </div>
      </div>

      {/* Control sliders section */}
      <div className="p-4 bg-white/[0.02]/40 backdrop-blur-sm border border-white/5 rounded-2xl space-y-3 shrink-0">
        <div className="flex justify-between items-center text-xs font-mono text-white/50">
          <span className="flex items-center gap-1">
            <Sliders size={12} className="text-pink-400" />
            SOUND DECK MIX VOLUME
          </span>
          <span className="text-white ml-2 text-right">{Math.round(musicVolume * 100)}%</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => onChangeVolume(musicVolume > 0 ? 0 : 0.5)}
            className="text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            {musicVolume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={musicVolume}
            onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            className="flex-1 h-1.5 rounded-lg bg-white/10 appearance-none cursor-pointer accent-pink-500 outline-none"
          />
        </div>
      </div>

      {/* Song Selection Deck list */}
      <div className="flex-1 overflow-y-auto scrollbar-hide space-y-2 pr-1">
        <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest px-1 mb-1">
          Select Background Soundtrack
        </div>
        
        {TRACK_LIST.map((track, idx) => {
          const isSelected = idx === currentTrackIndex;
          return (
            <button
              key={track.id}
              onClick={() => onSelectTrack(idx)}
              className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all duration-300 gap-3 group shrink-0 cursor-pointer ${
                isSelected 
                  ? `bg-white/[0.04] border-pink-500/40 text-white shadow-sm` 
                  : "bg-[#050a0d]/40 border-white/5 text-white/60 hover:border-white/10 hover:text-white/90"
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${track.color} flex items-center justify-center shrink-0 shadow-inner p-1 relative overflow-hidden`}>
                  {isSelected && isPlaying ? (
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-0 flex items-center justify-center">
                      <Disc size={14} className="text-white animate-spin" />
                    </div>
                  ) : (
                    <Music size={14} className="text-white/80" />
                  )}
                </div>
                <div className="truncate">
                  <div className={`text-xs font-serif font-bold tracking-wide truncate ${isSelected ? "text-pink-400" : "text-white/80 group-hover:text-white"}`}>
                    {track.title}
                  </div>
                  <div className="text-[10px] font-mono text-white/40 truncate mt-0.5">
                    {track.artist}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[9px] font-mono text-white/30">
                  {track.genre.split(" ")[0]}
                </span>
                <span className="text-[10px] font-mono text-white/40 bg-white/5 py-0.5 px-1 rounded">
                  {track.duration}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
