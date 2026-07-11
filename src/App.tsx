import { useState, useRef, useCallback } from "react";
import { detectPlatform, isValidUrl, PLATFORMS, Platform } from "./utils/platformDetector";
import {
  fetchVideoInfo,
  downloadFile,
  VideoInfo,
  DownloadStatus,
} from "./services/downloadService";
import PlatformIcon from "./components/PlatformIcon";

const SUPPORTED_PLATFORMS: Platform[] = [
  "tiktok",
  "youtube",
  "youtube_shorts",
  "instagram",
  "vk",
  "twitter",
  "facebook",
  "pinterest",
  "reddit",
];

const HOW_IT_WORKS = [
  {
    step: "1",
    icon: "📋",
    title: "Скопируйте ссылку",
    desc: "Откройте видео в приложении или браузере и скопируйте URL",
  },
  {
    step: "2",
    icon: "🔍",
    title: "Вставьте и нажмите",
    desc: "Вставьте ссылку в поле выше и нажмите «Скачать»",
  },
  {
    step: "3",
    icon: "⬇️",
    title: "Выберите качество",
    desc: "Выберите нужный формат и скачайте видео на устройство",
  },
];

const FEATURES = [
  { icon: "🚫", title: "Без водяного знака", desc: "Чистое видео без логотипов и надписей" },
  { icon: "🔊", title: "Со звуком", desc: "Полноценный звук, никакого беззвучного видео" },
  { icon: "🎯", title: "Без потери качества", desc: "Оригинальное качество: HD, Full HD, 4K" },
  { icon: "⚡", title: "Быстро и бесплатно", desc: "Мгновенное скачивание, без регистрации" },
  { icon: "🌐", title: "10+ платформ", desc: "TikTok, YouTube, Instagram, VK и другие" },
  { icon: "🔒", title: "Конфиденциально", desc: "Мы не храним ваши данные и ссылки" },
];

function formatDuration(dur: string) {
  return dur === "—" ? "—" : dur;
}

export default function App() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<DownloadStatus>("idle");
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState("");
  const [detectedPlatform, setDetectedPlatform] = useState<Platform | null>(null);
  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);
  const [pastedPulse, setPastedPulse] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUrlChange = useCallback((val: string) => {
    setUrl(val);
    setError("");
    setVideoInfo(null);
    if (val) {
      const p = detectPlatform(val);
      setDetectedPlatform(p !== "unknown" ? p : null);
    } else {
      setDetectedPlatform(null);
    }
  }, []);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      handleUrlChange(text);
      setPastedPulse(true);
      setTimeout(() => setPastedPulse(false), 600);
    } catch {
      inputRef.current?.focus();
    }
  }, [handleUrlChange]);

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) { setError("Вставьте ссылку на видео"); return; }
    if (!isValidUrl(trimmed)) { setError("Некорректная ссылка. Проверьте URL и попробуйте снова."); return; }

    const platform = detectPlatform(trimmed);
    if (platform === "unknown") {
      setError("Платформа не поддерживается. Попробуйте TikTok, YouTube, Instagram, VK и другие.");
      return;
    }

    setStatus("loading");
    setError("");
    setVideoInfo(null);

    try {
      const info = await fetchVideoInfo(trimmed, platform);
      setVideoInfo(info);
      setStatus("success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      setError(msg || "Не удалось получить информацию о видео. Проверьте ссылку.");
      setStatus("error");
    }
  }, [url]);

  const handleDownload = useCallback(async (qualityUrl: string, idx: number, title: string) => {
    setDownloadingIdx(idx);
    try {
      await downloadFile(qualityUrl, `${title.slice(0, 40)}.mp4`);
    } finally {
      setTimeout(() => setDownloadingIdx(null), 2000);
    }
  }, []);

  const handleClear = () => {
    setUrl("");
    setVideoInfo(null);
    setStatus("idle");
    setError("");
    setDetectedPlatform(null);
    inputRef.current?.focus();
  };

  const platformInfo = detectedPlatform ? PLATFORMS[detectedPlatform] : null;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-['Inter',sans-serif]">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-violet-700/20 blur-[120px] animate-pulse" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-600/15 blur-[100px] animate-pulse delay-1000" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-purple-900/20 blur-[80px] animate-pulse delay-2000" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/5 bg-black/20 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
              </div>
              <span className="font-bold text-lg tracking-tight">
                Snap<span className="text-violet-400">Load</span>
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1 text-xs text-white/40 bg-white/5 rounded-full px-3 py-1.5 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Сервис работает</span>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-16 pb-12 px-4 sm:px-6 text-center">
          <div className="max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 mb-6 text-sm text-violet-300">
              <span>✨</span>
              <span>Скачивайте видео бесплатно и без ограничений</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-4 leading-tight">
              Скачать видео{" "}
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                без водяного знака
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-white/50 mb-10 max-w-2xl mx-auto leading-relaxed">
              Скачивайте видео с TikTok, YouTube, Instagram Reels, VK и других платформ —
              без водяного знака, со звуком, в оригинальном качестве
            </p>

            {/* Main Input Card */}
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 sm:p-6 backdrop-blur-xl shadow-2xl shadow-black/50 mb-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  {/* Platform badge */}
                  {platformInfo && (
                    <div className={`absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-gradient-to-r ${platformInfo.gradient} text-white text-xs font-semibold px-2.5 py-1 rounded-full z-10`}>
                      <PlatformIcon platform={detectedPlatform!} size={12} />
                      <span>{platformInfo.name}</span>
                    </div>
                  )}
                  <input
                    ref={inputRef}
                    type="url"
                    value={url}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="Вставьте ссылку на видео (TikTok, YouTube, Instagram...)"
                    className={`w-full bg-white/5 border rounded-xl px-4 py-4 text-white placeholder-white/30 text-sm sm:text-base outline-none transition-all duration-200
                      ${platformInfo ? "pl-36" : ""}
                      ${pastedPulse ? "border-violet-400 bg-violet-500/10" : "border-white/10 focus:border-violet-500/50 focus:bg-white/8"}
                      ${error ? "border-red-500/50 bg-red-500/5" : ""}
                    `}
                    autoFocus
                  />
                  {url && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5 text-left">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                    {error}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/70 hover:text-white rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span className="hidden sm:inline">Вставить</span>
                  </button>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl px-6 py-3 text-sm sm:text-base transition-all duration-200 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
                  >
                    {status === "loading" ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        Получение данных...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        Скачать
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Supported platforms chips */}
            <div className="flex flex-wrap justify-center gap-2 text-xs text-white/40">
              {SUPPORTED_PLATFORMS.map((p) => (
                <span key={p} className="flex items-center gap-1.5 bg-white/5 border border-white/8 rounded-full px-3 py-1 hover:text-white/70 hover:bg-white/8 transition-colors cursor-default">
                  <PlatformIcon platform={p} size={12} />
                  {PLATFORMS[p].name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Results Section */}
        {status === "success" && videoInfo && (
          <section className="pb-12 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl shadow-black/50 animate-fadeIn">
                {/* Video Info Header */}
                <div className="p-5 sm:p-6 border-b border-white/8">
                  <div className="flex gap-4">
                    {/* Thumbnail */}
                    {videoInfo.thumbnail ? (
                      <div className="flex-shrink-0 w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden bg-white/5 border border-white/10">
                        <img
                          src={videoInfo.thumbnail}
                          alt="thumbnail"
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                        />
                      </div>
                    ) : (
                      <div className="flex-shrink-0 w-20 h-28 sm:w-24 sm:h-32 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <PlatformIcon platform={videoInfo.platform} size={32} className="text-white/20" />
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className={`inline-flex items-center gap-1.5 bg-gradient-to-r ${PLATFORMS[videoInfo.platform].gradient} text-white text-xs font-semibold px-2.5 py-1 rounded-full mb-2`}>
                        <PlatformIcon platform={videoInfo.platform} size={11} />
                        {PLATFORMS[videoInfo.platform].name}
                      </div>
                      <h3 className="font-semibold text-white text-sm sm:text-base leading-snug line-clamp-2 mb-2">
                        {videoInfo.title}
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/40">
                        {videoInfo.author && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                            </svg>
                            {videoInfo.author}
                          </span>
                        )}
                        {videoInfo.duration !== "—" && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {formatDuration(videoInfo.duration)}
                          </span>
                        )}
                        {videoInfo.views && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {videoInfo.views} просмотров
                          </span>
                        )}
                        {videoInfo.likes && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                            {videoInfo.likes}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Download Options */}
                <div className="p-5 sm:p-6 space-y-3">
                  <h4 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-3">
                    Варианты скачивания
                  </h4>
                  {videoInfo.qualities.map((q, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 bg-white/[0.03] hover:bg-white/[0.06] border border-white/8 hover:border-white/15 rounded-xl p-4 transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center
                          ${q.noWatermark ? "bg-violet-500/15 text-violet-400" : "bg-white/5 text-white/30"}
                        `}>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-white">{q.label}</span>
                            <div className="flex items-center gap-1">
                              <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full font-medium">
                                {q.resolution}
                              </span>
                              {q.noWatermark && (
                                <span className="text-xs bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-medium">
                                  ✓ без водяного знака
                                </span>
                              )}
                              {q.hasAudio && (
                                <span className="text-xs bg-blue-500/15 text-blue-400 px-2 py-0.5 rounded-full font-medium">
                                  🔊 звук
                                </span>
                              )}
                            </div>
                          </div>
                          {q.size && (
                            <span className="text-xs text-white/30">{q.size}</span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDownload(q.url, idx, videoInfo.title)}
                        disabled={downloadingIdx === idx}
                        className="flex-shrink-0 flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all duration-200 shadow-md shadow-violet-500/20 hover:shadow-violet-500/35 whitespace-nowrap"
                      >
                        {downloadingIdx === idx ? (
                          <>
                            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                            </svg>
                            <span className="hidden sm:inline">Загрузка...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                            <span>Скачать</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}

                  {/* Audio download for TikTok */}
                  {videoInfo.audioUrl && (
                    <div className="flex items-center justify-between gap-3 bg-white/[0.03] hover:bg-white/[0.06] border border-white/8 hover:border-white/15 rounded-xl p-4 transition-all duration-200">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" />
                          </svg>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-white">Только аудио (MP3)</span>
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-medium">MP3</span>
                            <span className="text-xs bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-medium">🎵 музыка</span>
                          </div>
                        </div>
                      </div>
                      <a
                        href={videoInfo.audioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="flex-shrink-0 flex items-center gap-2 bg-amber-600/80 hover:bg-amber-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all duration-200"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        <span>Скачать</span>
                      </a>
                    </div>
                  )}
                </div>

                {/* Notice for redirect platforms */}
                {videoInfo.platform !== "tiktok" && (
                  <div className="px-5 sm:px-6 pb-5">
                    <div className="flex items-start gap-2.5 bg-blue-500/8 border border-blue-500/15 rounded-xl p-3.5 text-xs text-blue-300/80">
                      <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                      </svg>
                      <span>
                        Нажатие на кнопку откроет проверенный сервис для скачивания.
                        Вставьте туда ссылку на видео для завершения скачивания.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* New Download Button */}
              <button
                onClick={handleClear}
                className="mt-4 w-full flex items-center justify-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors py-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Скачать ещё одно видео
              </button>
            </div>
          </section>
        )}

        {/* Loading Skeleton */}
        {status === "loading" && (
          <section className="pb-12 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
              <div className="bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl">
                <div className="p-5 sm:p-6 border-b border-white/8">
                  <div className="flex gap-4">
                    <div className="w-20 h-28 rounded-xl bg-white/5 animate-pulse" />
                    <div className="flex-1 space-y-3">
                      <div className="h-4 bg-white/5 rounded-full animate-pulse w-1/3" />
                      <div className="h-4 bg-white/5 rounded-full animate-pulse w-4/5" />
                      <div className="h-4 bg-white/5 rounded-full animate-pulse w-2/3" />
                      <div className="flex gap-2 mt-4">
                        <div className="h-3 bg-white/5 rounded-full animate-pulse w-16" />
                        <div className="h-3 bg-white/5 rounded-full animate-pulse w-12" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-5 sm:p-6 space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-16 bg-white/[0.03] border border-white/8 rounded-xl animate-pulse" />
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        <section className="py-16 px-4 sm:px-6 border-t border-white/5">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
              Почему выбирают{" "}
              <span className="text-violet-400">SnapLoad</span>
            </h2>
            <p className="text-white/40 text-center mb-10">Всё необходимое для комфортного скачивания видео</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURES.map((f, i) => (
                <div
                  key={i}
                  className="bg-white/[0.03] border border-white/8 rounded-2xl p-5 hover:bg-white/[0.05] hover:border-white/15 transition-all duration-200 group"
                >
                  <div className="text-2xl mb-3">{f.icon}</div>
                  <h3 className="font-semibold text-white mb-1.5">{f.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 px-4 sm:px-6 border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
              Как это работает
            </h2>
            <p className="text-white/40 text-center mb-10">Три простых шага до скачивания видео</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative">
              {/* Connector line */}
              <div className="hidden sm:block absolute top-8 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />
              {HOW_IT_WORKS.map((step, i) => (
                <div key={i} className="relative text-center">
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/20 flex items-center justify-center text-2xl relative z-10">
                      {step.icon}
                      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                        {step.step}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Supported platforms grid */}
        <section className="py-16 px-4 sm:px-6 border-t border-white/5">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
              Поддерживаемые платформы
            </h2>
            <p className="text-white/40 text-center mb-10">Скачивайте видео с любимых сервисов</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {SUPPORTED_PLATFORMS.map((p) => {
                const info = PLATFORMS[p];
                return (
                  <div
                    key={p}
                    className="bg-white/[0.03] border border-white/8 rounded-xl p-4 hover:bg-white/[0.06] hover:border-white/15 transition-all duration-200 group cursor-default"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${info.gradient} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                      <PlatformIcon platform={p} size={20} className="text-white" />
                    </div>
                    <div className="font-medium text-sm text-white">{info.name}</div>
                    <div className="text-xs text-white/40 mt-0.5">до {info.maxQuality}</div>
                    {info.supportsNoWatermark && (
                      <div className="text-xs text-emerald-400/70 mt-1 flex items-center gap-1">
                        <span>✓</span> без водяного знака
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 sm:px-6 border-t border-white/5">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">
              Частые вопросы
            </h2>
            <div className="space-y-3">
              {[
                {
                  q: "Это бесплатно?",
                  a: "Да, SnapLoad полностью бесплатен. Без подписок, скрытых платежей и регистрации."
                },
                {
                  q: "Нужно ли устанавливать приложение?",
                  a: "Нет, всё работает прямо в браузере. Просто вставьте ссылку — и скачивайте."
                },
                {
                  q: "Видео скачивается без водяного знака?",
                  a: "Да! Для TikTok мы скачиваем оригинальный файл без логотипа TikTok. Для других платформ используются проверенные сервисы."
                },
                {
                  q: "Сохраняется ли звук?",
                  a: "Да, видео скачивается со звуком. Для TikTok доступна также отдельная загрузка аудио."
                },
                {
                  q: "Какое максимальное качество?",
                  a: "Зависит от платформы: TikTok до 1080p HD, YouTube до 4K UHD, Instagram до 1080p."
                },
                {
                  q: "Вы храните мои данные или видео?",
                  a: "Нет. Мы не собираем, не храним и не передаём ваши данные или ссылки третьим лицам."
                }
              ].map((faq, i) => (
                <FaqItem key={i} question={faq.q} answer={faq.a} />
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                </div>
                <span className="font-bold text-sm">Snap<span className="text-violet-400">Load</span></span>
              </div>
              <div className="text-xs text-white/25 text-center">
                © 2025 SnapLoad · Только для скачивания публичного контента · Соблюдайте авторские права
              </div>
              <div className="text-xs text-white/25">
                v2.0 · Работает 24/7
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

// FAQ Accordion Item
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`bg-white/[0.03] border rounded-xl overflow-hidden transition-all duration-200 ${open ? "border-violet-500/30 bg-white/[0.05]" : "border-white/8 hover:border-white/15"}`}
    >
      <button
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
        onClick={() => setOpen(!open)}
      >
        <span className="font-medium text-sm sm:text-base text-white">{question}</span>
        <svg
          className={`w-4 h-4 text-white/40 flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-white/50 leading-relaxed">
          {answer}
        </div>
      )}
    </div>
  );
}
