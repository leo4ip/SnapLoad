export type Platform =
  | "tiktok"
  | "youtube"
  | "youtube_shorts"
  | "instagram"
  | "vk"
  | "twitter"
  | "facebook"
  | "pinterest"
  | "reddit"
  | "unknown";

export interface PlatformInfo {
  id: Platform;
  name: string;
  color: string;
  gradient: string;
  icon: string;
  emoji: string;
  supportsNoWatermark: boolean;
  maxQuality: string;
}

export const PLATFORMS: Record<Platform, PlatformInfo> = {
  tiktok: {
    id: "tiktok",
    name: "TikTok",
    color: "#010101",
    gradient: "from-[#010101] to-[#69C9D0]",
    icon: "tiktok",
    emoji: "🎵",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  youtube: {
    id: "youtube",
    name: "YouTube",
    color: "#FF0000",
    gradient: "from-[#FF0000] to-[#cc0000]",
    icon: "youtube",
    emoji: "▶️",
    supportsNoWatermark: true,
    maxQuality: "4K UHD",
  },
  youtube_shorts: {
    id: "youtube_shorts",
    name: "YouTube Shorts",
    color: "#FF0000",
    gradient: "from-[#FF0000] to-[#ff6b6b]",
    icon: "youtube_shorts",
    emoji: "🩳",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  instagram: {
    id: "instagram",
    name: "Instagram Reels",
    color: "#E1306C",
    gradient: "from-[#833AB4] via-[#E1306C] to-[#F77737]",
    icon: "instagram",
    emoji: "📸",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  vk: {
    id: "vk",
    name: "VK Видео",
    color: "#2787F5",
    gradient: "from-[#2787F5] to-[#0F4FBF]",
    icon: "vk",
    emoji: "💙",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  twitter: {
    id: "twitter",
    name: "X (Twitter)",
    color: "#000000",
    gradient: "from-[#000000] to-[#333333]",
    icon: "twitter",
    emoji: "🐦",
    supportsNoWatermark: true,
    maxQuality: "720p HD",
  },
  facebook: {
    id: "facebook",
    name: "Facebook",
    color: "#1877F2",
    gradient: "from-[#1877F2] to-[#0a52cc]",
    icon: "facebook",
    emoji: "👍",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  pinterest: {
    id: "pinterest",
    name: "Pinterest",
    color: "#E60023",
    gradient: "from-[#E60023] to-[#ad081b]",
    icon: "pinterest",
    emoji: "📌",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  reddit: {
    id: "reddit",
    name: "Reddit",
    color: "#FF4500",
    gradient: "from-[#FF4500] to-[#cc3700]",
    icon: "reddit",
    emoji: "🤖",
    supportsNoWatermark: true,
    maxQuality: "1080p HD",
  },
  unknown: {
    id: "unknown",
    name: "Неизвестная платформа",
    color: "#6366f1",
    gradient: "from-[#6366f1] to-[#8b5cf6]",
    icon: "unknown",
    emoji: "🌐",
    supportsNoWatermark: false,
    maxQuality: "—",
  },
};

export function detectPlatform(url: string): Platform {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace("www.", "");

    if (host.includes("tiktok.com") || host.includes("vm.tiktok.com")) {
      return "tiktok";
    }
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      if (u.pathname.includes("/shorts/")) return "youtube_shorts";
      return "youtube";
    }
    if (host.includes("instagram.com")) {
      return "instagram";
    }
    if (host.includes("vk.com") || host.includes("vkvideo.ru")) {
      return "vk";
    }
    if (host.includes("twitter.com") || host.includes("x.com")) {
      return "twitter";
    }
    if (host.includes("facebook.com") || host.includes("fb.watch")) {
      return "facebook";
    }
    if (host.includes("pinterest.com") || host.includes("pin.it")) {
      return "pinterest";
    }
    if (host.includes("reddit.com") || host.includes("redd.it")) {
      return "reddit";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
