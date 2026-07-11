import { Platform } from "../utils/platformDetector";

export interface VideoQuality {
  label: string;
  resolution: string;
  url: string;
  size?: string;
  hasAudio: boolean;
  noWatermark: boolean;
  ext: string;
}

export interface VideoInfo {
  title: string;
  author: string;
  thumbnail: string;
  duration: string;
  platform: Platform;
  qualities: VideoQuality[];
  audioUrl?: string;
  likes?: string;
  views?: string;
}

export type DownloadStatus = "idle" | "loading" | "success" | "error";

// TikWM API for TikTok
async function fetchTikTok(url: string): Promise<VideoInfo> {
  const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;

  const resp = await fetch(apiUrl, {
    headers: { "Content-Type": "application/json" },
  });
  const json = await resp.json();

  if (json.code !== 0 || !json.data) {
    throw new Error(json.msg || "Не удалось получить данные о видео");
  }

  const data = json.data;
  const qualities: VideoQuality[] = [];

  if (data.hdplay) {
    qualities.push({
      label: "HD качество (без водяного знака)",
      resolution: "1080p",
      url: data.hdplay,
      hasAudio: true,
      noWatermark: true,
      ext: "mp4",
    });
  }

  if (data.play) {
    qualities.push({
      label: "Стандартное качество (без водяного знака)",
      resolution: "720p",
      url: data.play,
      hasAudio: true,
      noWatermark: true,
      ext: "mp4",
    });
  }

  if (data.wmplay) {
    qualities.push({
      label: "С водяным знаком",
      resolution: "720p",
      url: data.wmplay,
      hasAudio: true,
      noWatermark: false,
      ext: "mp4",
    });
  }

  const durationSec = data.duration || 0;
  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;
  const duration = `${mins}:${secs.toString().padStart(2, "0")}`;

  return {
    title: data.title || "TikTok видео",
    author: data.author?.nickname || data.author?.unique_id || "Неизвестно",
    thumbnail: data.cover || data.origin_cover || "",
    duration,
    platform: "tiktok",
    qualities,
    audioUrl: data.music || undefined,
    likes: data.digg_count
      ? formatNumber(data.digg_count)
      : undefined,
    views: data.play_count ? formatNumber(data.play_count) : undefined,
  };
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

// For other platforms we use SnapSave / SaveFrom proxy approach
// Using a public free API: https://api.vevioz.com/api/button/videos/
// or we use a CORS-friendly proxy



function extractYouTubeId(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if (u.pathname.includes("/shorts/")) return u.pathname.split("/shorts/")[1].split("?")[0];
    return u.searchParams.get("v") || "";
  } catch {
    return "";
  }
}

// Main download function
export async function fetchVideoInfo(url: string, platform: Platform): Promise<VideoInfo> {
  switch (platform) {
    case "tiktok":
      return fetchTikTok(url);

    case "youtube":
    case "youtube_shorts":
    case "instagram":
    case "vk":
    case "twitter":
    case "facebook":
    case "pinterest":
    case "reddit":
      // For these platforms, we construct redirect-based download links
      return buildRedirectInfo(url, platform);

    default:
      throw new Error("Неподдерживаемая платформа");
  }
}

function buildRedirectInfo(url: string, platform: Platform): VideoInfo {
  const encoded = encodeURIComponent(url);

  const redirectMap: Record<string, VideoQuality[]> = {
    youtube: [
      {
        label: "Максимальное качество (4K/1080p)",
        resolution: "4K",
        url: `https://www.y2mate.com/youtube/${extractYouTubeId(url)}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
      {
        label: "Открыть в SaveFrom",
        resolution: "HD",
        url: `https://en.savefrom.net/#url=${encoded}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    youtube_shorts: [
      {
        label: "Скачать Shorts HD",
        resolution: "1080p",
        url: `https://www.y2mate.com/youtube/${extractYouTubeId(url)}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    instagram: [
      {
        label: "Скачать Reels/Пост HD",
        resolution: "1080p",
        url: `https://snapinsta.app/`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
      {
        label: "Открыть в SaveFrom",
        resolution: "HD",
        url: `https://en.savefrom.net/#url=${encoded}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    vk: [
      {
        label: "Скачать VK видео HD",
        resolution: "1080p",
        url: `https://en.savefrom.net/#url=${encoded}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    twitter: [
      {
        label: "Скачать видео с X/Twitter",
        resolution: "720p",
        url: `https://twittervideodownloader.com/?url=${encoded}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    facebook: [
      {
        label: "Скачать Facebook видео HD",
        resolution: "1080p",
        url: `https://fdown.net/`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    pinterest: [
      {
        label: "Скачать Pinterest видео",
        resolution: "HD",
        url: `https://www.pinterestvideodownloader.com/`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
    reddit: [
      {
        label: "Скачать Reddit видео со звуком",
        resolution: "HD",
        url: `https://redditsave.com/info?url=${encoded}`,
        hasAudio: true,
        noWatermark: true,
        ext: "mp4",
      },
    ],
  };

  const platformNames: Record<string, string> = {
    youtube: "YouTube",
    youtube_shorts: "YouTube Shorts",
    instagram: "Instagram",
    vk: "VK",
    twitter: "X (Twitter)",
    facebook: "Facebook",
    pinterest: "Pinterest",
    reddit: "Reddit",
  };

  return {
    title: `Видео с ${platformNames[platform] || platform}`,
    author: platformNames[platform] || platform,
    thumbnail: "",
    duration: "—",
    platform,
    qualities: redirectMap[platform] || [],
  };
}

export async function downloadFile(url: string, filename: string): Promise<void> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Ошибка загрузки");
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  } catch {
    // Fallback: open in new tab
    window.open(url, "_blank");
  }
}
