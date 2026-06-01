export type FridayPersonality = "sassy" | "hacker" | "gamer" | "bollywood";

export interface PersonaDetails {
  id: FridayPersonality;
  name: string;
  tagline: string;
  accentClass: string; // Tailwind colors like "from-violet-500 to-pink-500"
  accentGlow: string; // Neon shadow classes
  visualizerColor: string; // hex or rgb for canvas particles
  description: string;
  samplePhrase: string;
  avatarIcon: string;
}

export interface CodingNode {
  id: string;
  type: "sensor" | "trigger" | "parser" | "action" | "generator";
  label: string;
  description: string;
  x: number;
  y: number;
  config: {
    [key: string]: string;
  };
}

export interface CodingConnection {
  fromId: string;
  toId: string;
}

export interface SyncDevice {
  id: string;
  name: string;
  type: "mobile" | "pc" | "web";
  status: "online" | "offline" | "syncing";
  lastActive: string;
  latency: number;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  device: string;
  event: string;
  type: "info" | "warn" | "success";
}
