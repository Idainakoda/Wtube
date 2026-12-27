
import {
  ThumbsUp,
  Share2,
  ListPlus,
  Bell,
  Clock,
} from "lucide-react";

import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "../context/useAuth";

import {
  getVideoById,
  getAllVideos,
  getUserChannelSubscribers,
  toggleSubscription,
} from "../api/videoApi";

import { toggleVideoLike } from "../api/likeApi";
import CommentsSection from "../components/comments/CommentsSection";
import SaveVideoModal from "../components/video/SaveVideoModal";

import demoVideo from "../temp/tempVideo";

const DEFAULT_AVATAR = import.meta.env.VITE_DEFAULT_AVATAR;

const formatDuration = (seconds) => {
  if (!Number.isFinite(Number(seconds))) return "";

  const totalSeconds = Math.floor(Number(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const formatViews = (views = 0) => {
  return `${Number(views).toLocaleString()} views`;
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const Watch = () => {
  const { videoId } = useParams();

  const {
    user,
    isLoading: authLoading,
    requireAuth,
  } = useAuth();

  const [video, setVideo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState("");
  const [buffering, setBuffering] = useState(false);
  const [bufferingTimeout, setBufferingTimeout] = useState(false);

  const [subscribersCount, setSubscribersCount] = useState(0);
  const [subscribersLoading, setSubscribersLoading] = useState(false);
  const [subscribersError, setSubscribersError] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [subscriptionError, setSubscriptionError] = useState("");

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [likeError, setLikeError] = useState("");

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  const [recommendedVideos, setRecommendedVideos] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(true);
  const [recommendationsError, setRecommendationsError] = useState("");

  const bufferingTimer = useRef(null);

  // Fetch current video
  useEffect(() => {
    const controller = new AbortController();

    const fetchVideo = async () => {
      try {
        setLoading(true);
        setError("");
        setVideo(null);

        setVideoLoading(true);
        setVideoError("");
        setBuffering(false);
        setBufferingTimeout(false);

        clearTimeout(bufferingTimer.current);
        bufferingTimer.current = null;

        const useDemoData =
          import.meta.env.VITE_USE_DEMO_DATA === "true";

        if (useDemoData && videoId === demoVideo._id) {
          setVideo(demoVideo);
          setIsLiked(Boolean(demoVideo.isLiked));
          setLikesCount(demoVideo.likesCount || 0);
          setVideoLoading(false);
          return;
        }

        const result = await getVideoById(videoId, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setVideo(result);
        setIsLiked(Boolean(result.isLiked));
        setLikesCount(result.likesCount || 0);
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Failed to fetch video");
        setVideoLoading(false);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchVideo();

    return () => {
      controller.abort();
      clearTimeout(bufferingTimer.current);
    };
  }, [videoId]);

  // Fetch subscribers and current subscription status
  useEffect(() => {
    if (!video?.owner?._id || authLoading) return;

    const controller = new AbortController();

    const fetchSubscribers = async () => {
      try {
        setSubscribersLoading(true);
        setSubscribersError("");

        const result = await getUserChannelSubscribers(
          video.owner._id,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        setSubscribersCount(result.subscribersCount ?? 0);

        const subscribed = user?._id
          ? result.subscribers?.some((subscription) => {
            const subscriberId =
              subscription.subscriber?._id ??
              subscription.subscriber;

            return String(subscriberId) === String(user._id);
          })
          : false;

        setIsSubscribed(Boolean(subscribed));
      } catch (err) {
        if (err.name === "AbortError") return;

        setSubscribersError(
          err.message || "Failed to fetch subscriber count"
        );
      } finally {
        if (!controller.signal.aborted) {
          setSubscribersLoading(false);
        }
      }
    };

    fetchSubscribers();

    return () => controller.abort();
  }, [video?.owner?._id, user?._id, authLoading]);

  // Fetch recommended videos
  useEffect(() => {
    const controller = new AbortController();

    const fetchRecommendations = async () => {
      try {
        setRecommendationsLoading(true);
        setRecommendationsError("");

        const result = await getAllVideos({
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const videos = Array.isArray(result)
          ? result
          : result?.docs || result?.videos || [];

        const filteredVideos = videos.filter(
          (item) => String(item._id) !== String(videoId)
        );

        setRecommendedVideos(filteredVideos);
      } catch (err) {
        if (err.name === "AbortError") return;

        setRecommendationsError(
          err.message || "Unable to load recommended videos"
        );
      } finally {
        if (!controller.signal.aborted) {
          setRecommendationsLoading(false);
        }
      }
    };

    fetchRecommendations();

    return () => controller.abort();
  }, [videoId]);

  // Clear buffering timer when component unmounts
  useEffect(() => {
    return () => {
      clearTimeout(bufferingTimer.current);
    };
  }, []);

  // Subscribe / unsubscribe
  const handleSubscription = async () => {
    if (!video?.owner?._id || subscriptionLoading) return;

    try {
      setSubscriptionLoading(true);
      setSubscriptionError("");

      const result = await toggleSubscription(video.owner._id);

      setIsSubscribed(result.subscribed);

      setSubscribersCount((previousCount) =>
        Math.max(
          0,
          previousCount + (result.subscribed ? 1 : -1)
        )
      );
    } catch (err) {
      setSubscriptionError(
        err.message || "Unable to update subscription"
      );
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const handleSubscribeClick = () => {
    requireAuth(() => handleSubscription());
  };

  // Like / unlike video
  const handleVideoLike = async () => {
    if (!video?._id || likeLoading) return;

    try {
      setLikeLoading(true);
      setLikeError("");

      const result = await toggleVideoLike(video._id);

      setIsLiked(result.liked);

      setLikesCount((previousCount) =>
        Math.max(
          0,
          previousCount + (result.liked ? 1 : -1)
        )
      );
    } catch (err) {
      setLikeError(
        err.message || "Unable to update like"
      );
    } finally {
      setLikeLoading(false);
    }
  };

  const handleVideoLikeClick = () => {
    requireAuth(() => handleVideoLike());
  };

  // Open save modal
  const handleSaveClick = () => {
    requireAuth(() => setIsSaveModalOpen(true));
  };

  // Share current video
  const handleShare = async () => {
    const shareUrl = window.location.href;

    const shareData = {
      title: video?.title || "Watch this video on WTUBE",
      text: video?.description || "Check out this video!",
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        alert("Video link copied to clipboard!");
      } else {
        window.prompt("Copy this video link:", shareUrl);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Unable to share video:", err);
      }
    }
  };

  const isOwnChannel =
    user?._id &&
    video?.owner?._id &&
    String(user._id) === String(video.owner._id);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 xl:grid-cols-[minmax(0,1fr)_360px]">

        {/* Main content */}
        <main className="min-w-0">

          {/* Video player */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">

            {loading && (
              <div className="flex h-full items-center justify-center text-white">
                Loading video...
              </div>
            )}

            {!loading && error && (
              <div className="flex h-full items-center justify-center text-center text-red-400">
                {error}
              </div>
            )}

            {!loading && !error && video && (
              <>
                <video
                  key={video._id}
                  src={video.videoFile}
                  poster={video.thumbnail}
                  controls
                  playsInline
                  className="h-full w-full"
                  onLoadStart={() => {
                    setVideoLoading(true);
                    setVideoError("");
                  }}
                  onCanPlay={() => {
                    setVideoLoading(false);
                    setBuffering(false);
                    setBufferingTimeout(false);

                    clearTimeout(bufferingTimer.current);
                    bufferingTimer.current = null;
                  }}
                  onError={() => {
                    setVideoLoading(false);
                    setBuffering(false);
                    setVideoError(
                      "Unable to load the video. Please try again."
                    );
                    setBufferingTimeout(false);

                    clearTimeout(bufferingTimer.current);
                    bufferingTimer.current = null;
                  }}
                  onWaiting={() => {
                    setBuffering(true);

                    if (bufferingTimer.current) return;

                    bufferingTimer.current = setTimeout(() => {
                      setBufferingTimeout(true);
                      bufferingTimer.current = null;
                    }, 10000);
                  }}
                  onPlaying={() => {
                    setVideoLoading(false);
                    setBuffering(false);
                    setBufferingTimeout(false);

                    clearTimeout(bufferingTimer.current);
                    bufferingTimer.current = null;
                  }}
                >
                  Your browser does not support the video element.
                </video>

                {videoLoading && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-cyan-400" />
                  </div>
                )}
              </>
            )}

            {videoError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/90 p-4 text-center text-red-400">
                <p>{videoError}</p>
              </div>
            )}

            {bufferingTimeout && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 p-4 text-center">
                <div>
                  <p className="font-semibold text-amber-400">
                    Video is taking too long to load
                  </p>

                  <p className="mt-2 text-sm text-slate-300">
                    Please check your internet connection or try again.
                  </p>
                </div>
              </div>
            )}

            {buffering && !bufferingTimeout && !videoError && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-cyan-400" />
              </div>
            )}
          </div>

          {/* Video information */}
          {video && (
            <div className="mt-5">

              <h1 className="text-xl font-bold sm:text-2xl">
                {video.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">

                {/* Creator information */}
                <div className="flex flex-wrap items-center gap-3">

                  <Link to={`/channel/${video.owner?.username}`}>
                    <img
                      src={video.owner?.avatar || DEFAULT_AVATAR}
                      alt={video.owner?.fullName || "Creator"}
                      className="h-11 w-11 rounded-full object-cover"
                      onError={(event) => {
                        if (DEFAULT_AVATAR) {
                          event.currentTarget.src = DEFAULT_AVATAR;
                        }
                      }}
                    />
                  </Link>

                  <div>
                    <h3 className="font-semibold">
                      {video.owner?.fullName || video.owner?.username}
                    </h3>

                    <p className="text-xs text-slate-400">
                      {subscribersLoading
                        ? "Loading subscribers..."
                        : subscribersError
                          ? "Subscribers unavailable"
                          : `${subscribersCount.toLocaleString()} subscribers`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubscribeClick}
                    disabled={
                      subscriptionLoading ||
                      authLoading ||
                      !video.owner?._id ||
                      Boolean(isOwnChannel)
                    }
                    className={`ml-2 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${isSubscribed
                        ? "bg-slate-700 text-white hover:bg-slate-600"
                        : "bg-white text-black hover:bg-slate-200"
                      }`}
                  >
                    <Bell size={15} />

                    {subscriptionLoading
                      ? "Please wait..."
                      : isSubscribed
                        ? "Subscribed"
                        : "Subscribe"}
                  </button>

                  {subscriptionError && (
                    <p role="alert" className="text-sm text-red-400">
                      {subscriptionError}
                    </p>
                  )}
                </div>

                {/* Video actions */}
                <div className="flex flex-wrap items-center gap-2">

                  {/* Like */}
                  <button
                    type="button"
                    onClick={handleVideoLikeClick}
                    disabled={likeLoading || authLoading}
                    aria-pressed={isLiked}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition disabled:opacity-50 ${isLiked
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-800 hover:bg-slate-700"
                      }`}
                  >
                    <ThumbsUp size={17} />

                    {likeLoading
                      ? "Please wait..."
                      : `Like${likesCount > 0 ? ` · ${likesCount}` : ""}`}
                  </button>

                  {likeError && (
                    <p role="alert" className="text-sm text-red-400">
                      {likeError}
                    </p>
                  )}

                  {/* Share */}
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                  >
                    <Share2 size={17} />
                    Share
                  </button>

                  {/* Save */}
                  <button
                    type="button"
                    onClick={handleSaveClick}
                    disabled={authLoading || !video._id}
                    className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700 disabled:opacity-50"
                  >
                    <ListPlus size={17} />
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          {video && (
            <div className="mt-5 rounded-xl bg-slate-900 p-4">
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                <span>{formatViews(video.views)}</span>
                <span>{formatDate(video.createdAt)}</span>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                {video.description}
              </p>
            </div>
          )}
        </main>

        {/* Comments */}
        <aside className="min-w-0">
          {!loading && !error && video && (
            <CommentsSection videoId={videoId} />
          )}
        </aside>
      </div>

      {/* Recommended videos */}
      <section className="mx-auto mt-8 w-full max-w-[1600px] px-4 pb-8">

        <div className="mb-5">
          <h2 className="text-xl font-bold">
            Recommended Videos
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Discover more videos
          </p>
        </div>

        {recommendationsLoading && (
          <p className="text-sm text-slate-400">
            Loading recommended videos...
          </p>
        )}

        {recommendationsError && (
          <p role="alert" className="text-sm text-red-400">
            {recommendationsError}
          </p>
        )}

        {!recommendationsLoading &&
          !recommendationsError &&
          recommendedVideos.length === 0 && (
            <p className="text-sm text-slate-400">
              No other videos available right now.
            </p>
          )}

        {!recommendationsLoading &&
          recommendedVideos.length > 0 && (
            <div className="flex gap-5 overflow-x-auto overflow-y-visible px-2 pt-3 pb-6 scroll-smooth snap-x snap-mandatory">

              {recommendedVideos.map((recommendedVideo) => (
                <Link
                  key={recommendedVideo._id}
                  to={`/watch/${recommendedVideo._id}`}
                  className="group w-72 shrink-0 snap-start"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-800 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-cyan-500/20">

                    {recommendedVideo.thumbnail ? (
                      <img
                        src={recommendedVideo.thumbnail}
                        alt={recommendedVideo.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500">
                        No thumbnail
                      </div>
                    )}

                    {recommendedVideo.duration != null && (
                      <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs">
                        {formatDuration(recommendedVideo.duration)}
                      </span>
                    )}
                  </div>

                  {/* Video details */}
                  <div className="mt-3">
                    <h3 className="line-clamp-2 font-semibold transition-colors group-hover:text-cyan-400">
                      {recommendedVideo.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-400">
                      {recommendedVideo.owner?.fullName ||
                        recommendedVideo.owner?.username ||
                        "Unknown creator"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatViews(recommendedVideo.views)}
                      {recommendedVideo.createdAt &&
                        ` · ${formatDate(recommendedVideo.createdAt)}`}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
      </section>

      {/* Save video modal */}
      {isSaveModalOpen && user?._id && video?._id && (
        <SaveVideoModal
          videoId={video._id}
          userId={user._id}
          onClose={() => setIsSaveModalOpen(false)}
        />
      )}
    </div>
  );
};

export default Watch;
