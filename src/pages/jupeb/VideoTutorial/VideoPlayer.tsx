import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Search,
  Menu,
  X,
  ThumbsUp,
  ThumbsDown,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { Avatar2 } from "../../../assets/images";
import type { Comment } from "../../../types/video";
import {
  GetSectionAllVideos,
  GetComment,
  createComment,
  createEngagement,
} from "../../../service/video";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import Spinner from "../../../components/helpers/spinner";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import type { ActiveVideo } from "../../../types/video";
import { formatDateYouTubeStyle } from "../../../utils/tools";
import Hls from "hls.js";

/* --------------------  MOCK DATA  -------------------- */

/* --------------------  NATIVE VIDEO PLAYER  -------------------- */
const NativeVideoPlayer = ({
  src,
  playing,
  onPlay,
  onPause,
  onProgress,
  onDuration,
  volume,
  muted,
  token,
}: {
  src: string;
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;

  onProgress: (state: { played: number }) => void;

  onDuration: (d: number) => void;
  volume: number;
  muted: boolean;
  token: string;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [qualities, setQualities] = useState<
    { label: string; level: number }[]
  >([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1); // -1 = Auto
  const [isBuffering, setIsBuffering] = useState(false);
  const hlsRef = useRef<Hls | null>(null);

  /* keep external state in sync */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const update = () => {
      if (v.duration) {
        const played = v.currentTime / v.duration;
        setProgress(played);
        onProgress({ played });
      }
    };

    const loaded = () => {
      setDuration(v.duration);
      onDuration(v.duration);
      setIsBuffering(false);
    };

    const handleLoadStart = () => {
      setIsBuffering(true);
    };

    const handleWaiting = () => {
      setIsBuffering(true);
    };

    const handleCanPlay = () => {
      setIsBuffering(false);
    };

    v.addEventListener("timeupdate", update);
    v.addEventListener("loadedmetadata", loaded);
    v.addEventListener("ended", onPause);
    v.addEventListener("loadstart", handleLoadStart);
    v.addEventListener("waiting", handleWaiting);
    v.addEventListener("canplay", handleCanPlay);
    v.addEventListener("playing", () => setIsBuffering(false));

    return () => {
      v.removeEventListener("timeupdate", update);
      v.removeEventListener("loadedmetadata", loaded);
      v.removeEventListener("ended", onPause);
      v.removeEventListener("loadstart", handleLoadStart);
      v.removeEventListener("waiting", handleWaiting);
      v.removeEventListener("canplay", handleCanPlay);
      v.removeEventListener("playing", () => setIsBuffering(false));
    };
  }, [onProgress, onDuration, onPause]);

  /* play / pause */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    playing ? v.play().catch(() => {}) : v.pause();
  }, [playing]);

  /* volume / mute */
  const [localMuted, setLocalMuted] = useState(muted);
  const [localVolume, setLocalVolume] = useState(volume);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
    setLocalVolume(volume);
    setLocalMuted(muted);
  }, [volume, muted]);

  /* playback rate */
  useEffect(() => {
    const v = videoRef.current;
    if (v) v.playbackRate = speed;
  }, [speed]);

  /* seek */
  const seekTo = (ratio: number) => {
    const v = videoRef.current;
    if (v && duration) v.currentTime = ratio * duration;
  };

  /* fullscreen */
  const enterFullscreen = async () => {
    const v = videoRef.current;
    if (!v) return;

    try {
      // Try standard API first
      if (v.requestFullscreen) {
        await v.requestFullscreen();
      }
      // Webkit for Safari (iOS/macOS)
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      else if (v.webkitEnterFullscreen) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        v.webkitEnterFullscreen();
      }
      // Webkit for older Android
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      else if (v.webkitRequestFullscreen) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await v.webkitRequestFullscreen();
      }
      // IE/Edge
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      else if (v.msRequestFullscreen) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await v.msRequestFullscreen();
      }
      // Fallback for browsers that don't support fullscreen
      else {
        // Try document-level fullscreen as fallback
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      }
    } catch (_error) {
      // Fullscreen request failed
    }
  };

  /* format time */
  const formatTime = (s: number) => {
    if (isNaN(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? "0" : ""}${sec}`;
  };

  // hls setting
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (Hls.isSupported()) {
      const hls = new Hls({
        xhrSetup: (xhr) => {
          xhr.setRequestHeader("Authorization", `Bearer ${token}`);
          // Don't use credentials for CORS requests without proper server support
          xhr.withCredentials = false;
        },
      });

      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const levels = hls.levels.map((l, i) => ({
          level: i,
          label: `${l.height}p`,
        }));

        setQualities([{ level: -1, label: "Auto" }, ...levels]);
        setCurrentQuality(-1);
      });

      hls.on(Hls.Events.ERROR, (_event, _data) => {});

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Native HLS support (iOS Safari and PWA)
      video.src = src;
      // Trigger metadata load for iOS PWA
      video.load();
    }
  }, [src, token]);

  // quality selector
  const changeQuality = (level: number) => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = level;
    setCurrentQuality(level);
  };

  /* ------- RENDER ------- */

  return (
    <div className="relative w-full aspect-video bg-black">
      {/* <video
        ref={videoRef}
        src={src.trim()}
        className="w-full h-full"
        onPlay={onPlay}
        onPause={onPause}
        playsInline
        preload="metadata"
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
      /> */}
      <video
        ref={videoRef}
        className="w-full h-full"
        playsInline
        preload="metadata"
        controlsList="nodownload"
        crossOrigin="anonymous"
        onContextMenu={(e) => e.preventDefault()}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        webkitPlaysinline="true"
      />

      {/* loading spinner overlay */}
      {isBuffering && playing && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-black/80 rounded-lg p-6 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-600 border-t-white"></div>
          </div>
        </div>
      )}

      {/* centre play button */}
      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center">
          <button
            onClick={() => videoRef.current?.play()}
            className="bg-black/60 hover:bg-black/80 active:bg-black/90 rounded-full p-4 lg:p-6 transition-all duration-200 backdrop-blur-sm"
          >
            <Play className="w-8 h-8 lg:w-12 lg:h-12 text-white fill-current" />
          </button>
        </div>
      )}

      {/* bottom control bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
        {/* progress */}
        <div className="px-4 pb-3">
          <input
            type="range"
            min="0"
            max="1"
            step="any"
            value={progress}
            onChange={(e) => seekTo(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer 
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md
              [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full 
              [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-none"
          />
        </div>

        <div className="flex items-center justify-between px-4 pb-4">
          {/* left group */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => (playing ? onPause() : onPlay())}
              className="text-white p-3 rounded-full transition-colors active:bg-white/20"
            >
              {playing ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6" />
              )}
            </button>

            {/* mute / volume button - visible on all devices */}
            <button
              onClick={() => {
                const v = videoRef.current;
                if (v) {
                  v.muted = !v.muted;
                  setLocalMuted(v.muted);
                }
              }}
              className="text-white p-2 rounded-full transition-colors active:bg-white/20"
            >
              {localMuted || localVolume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>

            {/* volume slider - desktop only */}
            <div className="hidden lg:flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={localVolume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (videoRef.current) {
                    videoRef.current.volume = v;
                    videoRef.current.muted = v === 0;
                    setLocalVolume(v);
                    setLocalMuted(v === 0);
                  }
                }}
                className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer 
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 
                  [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
            </div>

            {/* time */}
            <span className="text-white text-sm font-medium">
              {formatTime(videoRef.current?.currentTime || 0)} /{" "}
              {formatTime(duration)}
            </span>
          </div>

          {/* right group – speed + fullscreen */}
          <div className="flex items-center gap-2">
            {/* playback speed */}
            <select
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="bg-black/60 text-white text-xs rounded px-2 py-1 outline-none"
            >
              <option value={0.5}>0.5×</option>
              <option value={0.75}>0.75×</option>
              <option value={1}>1×</option>
              <option value={1.25}>1.25×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>

            <select
              value={currentQuality}
              onChange={(e) => changeQuality(Number(e.target.value))}
              className="bg-black/60 text-white text-xs rounded px-2 py-1 outline-none"
            >
              {qualities.map((q) => (
                <option key={q.level} value={q.level}>
                  {q.label}
                </option>
              ))}
            </select>

            {/* fullscreen */}
            <button
              onClick={enterFullscreen}
              className="text-white p-2 rounded-full transition-colors active:bg-white/20"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --------------------  MAIN PAGE COMPONENT  -------------------- */
const VideoPlayer: React.FC = () => {
  // const [activeVideo, setActiveVideo] = useState<Video>(sampleVideos[0]);
  const [playing, setPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // const [videos, setVideos] = useState<Video[]>(sampleVideos);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [sortBy, _setSortBy] = useState<"newest" | "oldest">("newest");
  const [, setProgress] = useState(0);
  const [volume] = useState(0.8);
  const [, setPlayed] = useState(0);
  const [seeking] = useState(false);
  const [, setDuration] = useState(0);
  const [muted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [controlsTimeout, setControlsTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [commentsExpanded, setCommentsExpanded] = useState(false);
  const studentId = useSelector((state: ReduxStore) => state.auth.userId);
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const { sectionId, videoId } = useParams<{
    sectionId: string;
    videoId: string;
  }>();
  const [videoLoading, setVideoLoading] = useState(true);
  const [_error, setError] = useState("");
  const [activeVideo, setActiveVideo] = useState<ActiveVideo | null>(null);
  const [videos, setVideos] = useState<ActiveVideo[]>([]);
  const [sectionDescription, setSectionDescription] = useState<string>("");
  const [chapterId, setChapterId] = useState<string>("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [_action, _setAction] = useState<"like" | "dislike" | null>(null);
  const [videoToken, setVideoToken] = useState<string>("");
  /* initialise like flags */
  useEffect(() => {
    videos.forEach((v) => {
      v.likes = 0;
      v.disLikes = 0;
    });
  }, []);

  /* auto-hide controls on mobile */
  useEffect(() => {
    if (controlsTimeout) clearTimeout(controlsTimeout);
    if (playing && showControls && window.innerWidth <= 768) {
      const t = setTimeout(() => setShowControls(false), 3000);
      setControlsTimeout(t);
    }
    return () => {
      if (controlsTimeout) clearTimeout(controlsTimeout);
    };
  }, [playing, showControls]);

  /* -------- handlers -------- */
  const handleVideoSelect = (video: ActiveVideo) => {
    setActiveVideo(video);
    setChapterId(video._id);
    setPlaying(true);
    setSidebarOpen(false);
    setProgress(0);
    setPlayed(0);
    setDuration(0);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    setCommentLoading(true);
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const userId = studentId ? String(studentId) : "";
      const videoId = activeVideo?.videoId;
      const message = newComment;
      await createComment(
        userId,
        videoId,
        program || "",
        chapterId || "",
        message,
      );

      const c: Comment = {
        id: comments.length + 1,
        userName: "Current User",
        avatar: "Avatar2",
        userImage: "Avatar2",
        message: newComment,
        updatedAt: "Just now",
        userId: studentId ? String(studentId) : "",
      };
      setComments([c, ...comments]);
      setNewComment("");
      setCommentLoading(false);
    } catch (error) {
      void error;
      setCommentLoading(false);
    }
  };

  const handleProgress = (state: { played: number }) => {
    if (!seeking) {
      setProgress(state.played * 100);
      setPlayed(state.played);
    }
  };
  const handleDuration = (d: number) => setDuration(d);

  /* derived */
  const filteredVideos =
    videos && Array.isArray(videos) && videos.length > 0
      ? videos.filter((v) => {
          const title = v?.videoTitle?.toLowerCase?.() ?? "";
          const description = sectionDescription?.toLowerCase?.() ?? "";
          const query = searchQuery.toLowerCase();
          return title.includes(query) || description.includes(query);
        })
      : [];
  const sortedComments = [...comments].sort((a, b) =>
    sortBy === "newest"
      ? new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      : new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime(),
  );

  // video fetching
  const navigate = useNavigate();
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setVideoLoading(true);
        setError("");
        if (!studentId || !sectionId || !videoId) {
          navigate("/video-tutorial");
        }
        const data = await GetSectionAllVideos(studentId, sectionId, videoId);
        const currentVideo = data.data.lastViewChapter;
        const allVideos = data.data.chapters;
        setSectionDescription(data.data.description);
        setVideos(allVideos);
        setActiveVideo(currentVideo);
        setChapterId(currentVideo._id);
        setVideoToken(data.data.videoToken);

        setVideoLoading(false);
      } catch (err) {
        void err;
        setError("Failed to load Video . Please try again later.");
      } finally {
        setVideoLoading(false);
      }
    };
    void fetchVideos();
  }, [studentId, sectionId, videoId, navigate]);

  // comment fetching

  useEffect(() => {
    const fetchComments = async () => {
      if (!chapterId) return;
      try {
        const data = await GetComment(chapterId);
        // Handle different response structures
        const commentsList = data.videoComments;
        setComments(commentsList);
      } catch (err) {
        void err;
        setComments([]);
      }
    };

    void fetchComments();
  }, [chapterId]);

  // engagement tracking
  const trackEngagement = async (type: string) => {
    try {
      const likeOrDislike = await createEngagement(
        studentId ? String(studentId) : "",
        activeVideo?.videoId,
        type,
      );
      void likeOrDislike;
    } catch (error) {
      void error;
    }
  };

  /* ----------  RENDER  ---------- */
  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* header */}
      <header className="w-full bg-white px-3 py-2.5 border-b sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.history.back()}
              className="p-2.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 rounded-full hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-700" />
            </button>
            <button
              className="hidden lg:block bg-[#106EBE] text-white px-4 py-2 rounded-lg text-sm font-medium"
              onClick={() => (window.location.href = "/exam-history")}
            >
              Practice Exams
            </button>
          </div>
        </div>
      </header>

      <div className="lg:max-w-full lg:mx-auto lg:px-6 lg:py-6">
        {/* mobile practice exam */}
        <div className="lg:hidden px-3 py-3 bg-gray-50">
          <button
            className="w-full bg-[#106EBE] text-white py-3 rounded-lg font-medium"
            onClick={() => (window.location.href = "/exam-history")}
          >
            Practice Exams
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:gap-6">
          {/* main content */}
          <main className="flex-1">
            <div className="bg-white lg:rounded-xl lg:shadow-sm overflow-hidden">
              {/*  NATIVE PLAYER  */}
              {videoLoading || !activeVideo ? (
                <Spinner />
              ) : (
                <NativeVideoPlayer
                  src={`https://video.easereads.com/${activeVideo.link}`}
                  playing={playing}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onProgress={handleProgress}
                  onDuration={handleDuration}
                  volume={volume}
                  muted={muted}
                  token={videoToken}
                />
              )}

              <div className="p-3 lg:p-6">
                <h1 className="text-lg lg:text-2xl font-bold text-gray-900 mb-2 lg:mb-3 leading-tight">
                  {activeVideo?.videoTitle}
                </h1>

                <div className="flex flex-col gap-3 lg:hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600 text-sm">
                      <span>{activeVideo?.view} views</span>
                      <span className="mx-2">•</span>
                      <span>
                        {activeVideo?.createdAt
                          ? formatDateYouTubeStyle(activeVideo.createdAt)
                          : ""}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => trackEngagement("like")}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-full transition-colors flex-1 justify-center ${
                        activeVideo?.likes
                          ? "bg-blue-100 text-blue-600"
                          : "bg-gray-100 text-gray-600 active:bg-gray-200"
                      }`}
                    >
                      <ThumbsUp
                        className={`w-4 h-4 ${activeVideo?.likes ? "fill-current" : ""}`}
                      />
                      <span className="text-sm font-medium">
                        {activeVideo?.likes.toLocaleString()}
                      </span>
                    </button>
                    <button
                      onClick={() => trackEngagement("dislike")}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-full transition-colors flex-1 justify-center ${
                        activeVideo?.disLikes
                          ? "bg-red-100 text-red-600"
                          : "bg-gray-100 text-gray-600 active:bg-gray-200"
                      }`}
                    >
                      <ThumbsDown
                        className={`w-4 h-4 ${activeVideo?.disLikes ? "fill-current" : ""}`}
                      />
                      <span className="text-sm font-medium">
                        {activeVideo?.disLikes}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="hidden lg:flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center text-gray-600 text-sm">
                    <span>{activeVideo?.view} views</span>
                    <span className="mx-2">•</span>
                    <span>
                      {activeVideo?.createdAt
                        ? formatDateYouTubeStyle(activeVideo.createdAt)
                        : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => trackEngagement("like")}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        activeVideo?.likes
                          ? "bg-blue-100 text-blue-600"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <ThumbsUp
                        className={`w-4 h-4 ${activeVideo?.likes ? "fill-current" : ""}`}
                      />
                      <span className="text-sm font-medium">
                        {activeVideo?.likes}
                      </span>
                    </button>
                    <button
                      onClick={() => trackEngagement("dislike")}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                        activeVideo?.disLikes
                          ? "bg-red-100 text-red-600"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <ThumbsDown
                        className={`w-4 h-4 ${activeVideo?.disLikes ? "fill-current" : ""}`}
                      />
                      <span className="text-sm font-medium">
                        {activeVideo?.disLikes}
                      </span>
                    </button>
                  </div>
                </div>

                {/* description */}
                <div className="lg:hidden">
                  <button
                    onClick={() => setDescriptionExpanded((e) => !e)}
                    className="flex items-center justify-between w-full py-2 text-left"
                  >
                    <span className="text-sm font-medium text-gray-700">
                      Description
                    </span>
                    {descriptionExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                  {descriptionExpanded && (
                    <div className="pb-4">
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {sectionDescription}
                      </p>
                    </div>
                  )}
                </div>
                <div className="hidden lg:block">
                  <p className="text-gray-700 mb-6">{sectionDescription}</p>
                </div>

                <hr className="border-gray-200 mb-4 lg:mb-6" />

                {/* comments */}
                <div>
                  {/* mobile comments toggle */}
                  <div className="lg:hidden">
                    <button
                      onClick={() => setCommentsExpanded((e) => !e)}
                      className="flex items-center justify-between w-full py-2 text-left"
                    >
                      <span className="text-sm font-medium text-gray-900">
                        {comments.length} Comments
                      </span>
                      {commentsExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  </div>

                  {/* desktop comments header */}
                  <div className="hidden lg:flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {comments.length} Comments
                    </h2>
                  </div>

                  {/* comments content */}
                  <div
                    className={`${
                      commentsExpanded || window.innerWidth >= 1024
                        ? "block"
                        : "hidden"
                    } lg:block`}
                  >
                    {/* add comment */}
                    <form onSubmit={handleCommentSubmit} className="mb-6">
                      <div className="flex gap-3">
                        <img
                          src={Avatar2}
                          alt="User"
                          className="w-8 h-8 lg:w-10 lg:h-10 rounded-full flex-shrink-0"
                        />
                        <div className="flex-1">
                          <div className="relative">
                            <textarea
                              placeholder="Add a public comment..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              rows={2}
                              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            />
                            {newComment.trim() && (
                              <div className="flex justify-end gap-2 mt-2">
                                <button
                                  type="button"
                                  onClick={() => setNewComment("")}
                                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                  Cancel
                                </button>
                                {commentLoading ? (
                                  <button
                                    type="button"
                                    disabled
                                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                                  >
                                    Commenting...
                                  </button>
                                ) : (
                                  <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                                  >
                                    Comment
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </form>

                    {/* comments list */}
                    <div className="space-y-4 lg:space-y-6">
                      {sortedComments.map((c) => (
                        <div key={c.id} className="flex gap-3">
                          <img
                            src={c.avatar}
                            alt={c.userName}
                            className="w-8 h-8 lg:w-10 lg:h-10 rounded-full flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {c.userName}
                              </p>
                              <span className="text-xs text-gray-500 flex-shrink-0">
                                •{" "}
                                {c.updatedAt
                                  ? formatDateYouTubeStyle(c.updatedAt)
                                  : ""}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 mb-2 leading-relaxed">
                              {c.message}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* sidebar */}
          <aside
            className={`lg:block w-full lg:w-96 ${
              sidebarOpen ? "fixed inset-0 z-50 bg-white" : "hidden"
            }`}
          >
            {sidebarOpen && (
              <div className="h-full flex flex-col">
                <div className="p-4 border-b flex items-center justify-between">
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="p-2 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  {/* search */}
                  <div className="relative mb-6">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search videos..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* video list */}
                  <div className="space-y-3">
                    {filteredVideos.length > 0 ? (
                      filteredVideos.map((v) => (
                        <div
                          key={v._id}
                          onClick={() => handleVideoSelect(v)}
                          className={`flex gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 active:scale-95 ${
                            activeVideo?._id === v._id
                              ? "bg-blue-50 border-2 border-blue-200"
                              : "bg-gray-50 active:bg-gray-100 border-2 border-transparent"
                          }`}
                        >
                          <div className="relative flex-shrink-0">
                            <img
                              src="https://f005.backblazeb2.com/file/EaseReads/new-logo.png"
                              alt={v.videoTitle}
                              className="w-28 h-16 object-cover rounded-lg"
                            />
                            <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                              15
                            </div>
                            {activeVideo?._id === v._id && (
                              <div className="absolute inset-0 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                  <Play className="w-4 h-4 text-white fill-current" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-2 mb-1 text-gray-800 leading-tight">
                              {v.videoTitle}
                            </p>
                            <p className="text-xs text-gray-600 mb-1 truncate">
                              EaseReads
                            </p>
                            <div className="flex items-center text-xs text-gray-500">
                              <span>{v.view ?? 0} views</span>
                              <span className="mx-1">•</span>
                              <span>
                                {v.createdAt
                                  ? formatDateYouTubeStyle(v.createdAt)
                                  : ""}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        No videos found
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* desktop sidebar */}
            {!sidebarOpen && (
              <div className="bg-white rounded-xl shadow-sm p-4 sticky top-24">
                <div className="relative mb-6">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search videos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {filteredVideos.length > 0 ? (
                    filteredVideos.map((v) => (
                      <div
                        key={v._id}
                        onClick={() => handleVideoSelect(v)}
                        className={`flex gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                          activeVideo?._id === v._id
                            ? "bg-blue-50 border-2 border-blue-200"
                            : "bg-gray-50 hover:bg-gray-100 border-2 border-transparent"
                        }`}
                      >
                        <div className="relative flex-shrink-0">
                          <img
                            src="https://f005.backblazeb2.com/file/EaseReads/new-logo.png"
                            alt={v.videoTitle}
                            className="w-24 h-16 sm:w-32 sm:h-20 object-cover rounded-lg"
                          />
                          <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 rounded">
                            15
                          </div>
                          {activeVideo?._id === v._id && (
                            <div className="absolute inset-0 bg-blue-500/20 rounded-lg flex items-center justify-center">
                              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                <Play className="w-4 h-4 text-white fill-current" />
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-2 mb-1 text-gray-800">
                            {v.videoTitle}
                          </p>
                          <p className="text-xs text-gray-600 mb-1">
                            EaseReads
                          </p>
                          <div className="flex items-center text-xs text-gray-500">
                            <span>{v.view ?? 0} views</span>
                            <span className="mx-1">•</span>
                            <span>
                              {v.createdAt
                                ? formatDateYouTubeStyle(v.createdAt)
                                : ""}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      No videos found
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
