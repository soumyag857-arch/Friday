export function processCommand(command: string): {
  action: string;
  url?: string;
  isBrowserAction: boolean;
} {
  const rawLower = command.toLowerCase().trim();
  
  // Clean command by stripping optional 'friday' prefix triggers to handle user sentences smoothly
  let lowerCmd = rawLower
    .replace(/^(friday|hey friday|ok friday|please friday|listen friday|hi friday|friday please|friday open|friday launch)\s+/, "")
    .trim();

  // If the command is just trigger name, return default empty
  if (lowerCmd === "friday" || lowerCmd === "hey friday") {
    return { action: "", isBrowserAction: false };
  }

  // 1. Direct App Mappings (Support for all apps Soumyo might need)
  if (lowerCmd.includes("whatsapp") || lowerCmd.includes("whats app")) {
    // Check if it's the complex message sending variant first
    const waMatch = lowerCmd.match(
      /(?:send|message|whatsapp)\s+to\s+([\d\+\s]+)\s+saying\s+(.+)$/
    );
    if (waMatch) {
      const number = waMatch[1].replace(/\s+/g, "");
      const message = encodeURIComponent(waMatch[2].trim());
      return {
        action: `Sending your WhatsApp message to ${waMatch[1]}. Let's hope they reply fast, Soumyo.`,
        url: `https://web.whatsapp.com/send?phone=${number}&text=${message}`,
        isBrowserAction: true,
      };
    }
    // General opening fallback
    return {
      action: "Launching WhatsApp Web. Don't waste too much time chatting, Soumyo!",
      url: "https://web.whatsapp.com",
      isBrowserAction: true,
    };
  }

  if (lowerCmd.includes("discord")) {
    return {
      action: "Launching Discord... Time to check up on your gamer clans!",
      url: "https://discord.com/app",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("steam")) {
    return {
      action: "Opening the Steam Store. Don't go buying more games you won't play!",
      url: "https://store.steampowered.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("valorant") || lowerCmd.includes("vlr")) {
    return {
      action: "Spinning up the Valorant Stats Tracker. Let's see if you're actually top tier!",
      url: "https://tracker.gg/valorant",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("figma")) {
    return {
      action: "Opening Figma. Ready to design another masterful glassmorphic UI?",
      url: "https://figma.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("github") || lowerCmd.includes("git")) {
    return {
      action: "Opening GitHub. Time to commit code or push a new master repository!",
      url: "https://github.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("pinterest")) {
    return {
      action: "Opening Pinterest... scouting for some visual web design inspiration, right?",
      url: "https://pinterest.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("reddit")) {
    return {
      action: "Opening Reddit. Don't fall too deep into the rabbit hole!",
      url: "https://www.reddit.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("chatgpt") || lowerCmd.includes("openai")) {
    return {
      action: "Opening OpenAI ChatGPT. Hey, don't ask it to do all your work!",
      url: "https://chatgpt.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("instagram") || lowerCmd.includes("insta")) {
    return {
      action: "Opening Instagram. Checking out some trendy designs or reels?",
      url: "https://www.instagram.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("facebook") || lowerCmd.includes("fb")) {
    return {
      action: "Opening Facebook. Retro social networking active!",
      url: "https://www.facebook.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("gmail") || lowerCmd.includes("mail")) {
    return {
      action: "Opening your Gmail inbox. Check out those cool developer newsletters!",
      url: "https://mail.google.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("netflix")) {
    return {
      action: "Opening Netflix. Chill time active after massive coding sessions!",
      url: "https://www.netflix.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("twitch")) {
    return {
      action: "Opening Twitch. Time to watch some pro gaming streams!",
      url: "https://www.twitch.tv",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("linkedin")) {
    return {
      action: "Opening LinkedIn. Upgrading your professional developer presence!",
      url: "https://www.linkedin.com",
      isBrowserAction: true,
    };
  }
  if (lowerCmd.includes("twitter") || lowerCmd.includes(" x ")) {
    return {
      action: "Opening X. Time to read some tech tweets and visual design feedback!",
      url: "https://x.com",
      isBrowserAction: true,
    };
  }

  if (lowerCmd.includes("google search") || lowerCmd.startsWith("search google for") || lowerCmd.startsWith("google for") || lowerCmd.startsWith("search for")) {
    const query = lowerCmd.replace(/(google search|search google for|google for|search for)/g, "").trim();
    if (query) {
      return {
        action: `Searching Google for "${query}"...`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        isBrowserAction: true,
      };
    }
  }
  if (lowerCmd.includes("translate")) {
    return {
      action: "Opening Google Translate. Aapki bhasha, aapka style!",
      url: "https://translate.google.com",
      isBrowserAction: true,
    };
  }

  // Call command: "Call [number]"
  const callMatch = lowerCmd.match(/^(?:call|dial|ring|phone)\s+(.+)$/);
  if (callMatch) {
    const number = callMatch[1].trim().replace(/\s+/g, "");
    return {
      action: `Dialing ${callMatch[1]}. Make sure you have your phone ready, Soumyo!`,
      url: `tel:${number}`,
      isBrowserAction: true,
    };
  }

  // General Browsing: "Open [website name]" or "launch [website name]"
  const openMatch = lowerCmd.match(/^(?:open|launch|goto|go\s+to)\s+(.+)$/);
  if (
    openMatch &&
    !lowerCmd.includes("youtube") &&
    !lowerCmd.includes("spotify")
  ) {
    const rawTarget = openMatch[1].trim();
    let url = "";
    
    if (/^https?:\/\//i.test(rawTarget)) {
      url = rawTarget;
    } else if (/^(tel|mailto|sms|whatsapp):/i.test(rawTarget)) {
      url = rawTarget;
    } else if (/^\+?\d[\d-\s()]{4,15}$/.test(rawTarget)) {
      url = `tel:${rawTarget.replace(/\s+/g, "")}`;
    } else {
      let website = rawTarget.replace(/\s+/g, "");
      if (!website.includes(".")) {
        website += ".com";
      }
      url = `https://www.${website}`;
    }

    return {
      action: `Opening ${openMatch[1]} for you.`,
      url: url,
      isBrowserAction: true,
    };
  }

  // Media Search: "Play [song/video] on YouTube" or just "play [song/video]"
  const ytMatch = lowerCmd.match(/^(?:play|watch)\s+(.+?)(?:\s+on\s+youtube)?$/);
  if (ytMatch && !lowerCmd.includes("spotify")) {
    const query = encodeURIComponent(ytMatch[1].trim());
    return {
      action: `Playing "${ytMatch[1]}" on YouTube. Don't judge my music taste, Soumyo!`,
      url: `https://www.youtube.com/results?search_query=${query}`,
      isBrowserAction: true,
    };
  }

  // Media Search: "Search [query] on Spotify"
  const spotifyMatch = lowerCmd.match(/^(?:search|play)\s+(.+?)\s+on\s+spotify$/);
  if (spotifyMatch) {
    const query = encodeURIComponent(spotifyMatch[1].trim());
    return {
      action: `Searching "${spotifyMatch[1]}" on Spotify. Ready to listen to some sweet vibes?`,
      url: `https://open.spotify.com/search/${query}`,
      isBrowserAction: true,
    };
  }

  return { action: "", isBrowserAction: false };
}
