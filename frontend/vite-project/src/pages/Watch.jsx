import {
  ThumbsUp, Share2,
  ListPlus, MoreHorizontal,
  Bell, MessageCircle,
  Play, Clock,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getVideoById, getUserChannelSubscribers, toggleSubscription } from "../api/videoApi";
import demoVideo from "../temp/tempVideo";

const Watch = () => {
  const { videoId } = useParams();
  const { user, isLoading: authLoading, requireAuth } = useAuth();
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
  const bufferingTimer = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchVideo = async () => {
      try {
        setLoading(true);
        setError("");

        const USE_DEMO_DATA =
          import.meta.env.VITE_USE_DEMO_DATA === "true";

        if (USE_DEMO_DATA && videoId === demoVideo._id) {
          setVideo(demoVideo);
          return;
        }

        const result = await getVideoById(videoId, {
          signal: controller.signal,
        });

        setVideo(result);
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Failed to fetch video");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchVideo();

    return () => {
      controller.abort();
    };
  },
    [videoId]);

  useEffect(() => {
    if (!video?.owner?._id || subscriptionLoading) {
      return;
    }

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

        // Determine whether the logged-in user subscribes
        // to this channel.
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

  const handleSubscription = async () => {
    if (
      !video?.owner?._id ||
      subscriptionLoading ||
      !user?._id
    ) {
      return;
    }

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


  const recommendedVideos = [
    {
      id: 1,
      title: "Building Modern Web Applications with React",
      creator: "Code Academy",
      views: "125K views",
      time: "2 days ago",
      duration: "18:42",
      color: "from-blue-600 to-cyan-500",
    },
    {
      id: 2,
      title: "Complete Backend Development Roadmap",
      creator: "Tech World",
      views: "89K views",
      time: "1 week ago",
      duration: "24:15",
      color: "from-purple-600 to-pink-500",
    },
    {
      id: 3,
      title: "Master JavaScript in One Video",
      creator: "Programming Hub",
      views: "210K views",
      time: "3 days ago",
      duration: "32:10",
      color: "from-amber-500 to-orange-600",
    },
    {
      id: 4,
      title: "MongoDB Explained for Beginners",
      creator: "Dev Simplified",
      views: "56K views",
      time: "5 days ago",
      duration: "15:30",
      color: "from-emerald-600 to-teal-500",
    },
    {
      id: 5,
      title: "MongoDB Explained for Beginners",
      creator: "Dev Simplified",
      views: "56K views",
      time: "5 days ago",
      duration: "15:30",
      color: "from-emerald-600 to-teal-500",
    },
  ];

  useEffect(() => {
    return () => {
      clearTimeout(bufferingTimer.current);
    };
  }, []);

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
              <div className="flex h-full items-center justify-center text-red-400">
                {error}
              </div>
            )}

            {!loading && !error && video && (
              <video
                key={video._id}
                src={video.videoFile}
                poster={video.thumbnail}
                controls
                className="h-full w-full"
                onLoadStart={() => {
                  setVideoLoading(true);
                  setVideoError("");
                }}

                onCanPlay={() => {
                  setVideoLoading(false);
                }}

                onError={() => {
                  setVideoLoading(false);
                  setBuffering(false);
                  setVideoError("Unable to load the video.Please try again");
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
                  setBuffering(false);
                  setBufferingTimeout(false);

                  clearTimeout(bufferingTimer.current);
                  bufferingTimer.current = null;
                }}
              >
                Your browser does not support the video element.
              </video>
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
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-cyan-400" />
              </div>
            )}

          </div>

          {/* Video information */}
          <div className="mt-5">
            <h1 className="text-xl font-bold sm:text-2xl">
              Complete Full Stack Web Development Roadmap
            </h1>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">

              {/* Creator information */}
              <div className="flex items-center gap-3">
                <img src={video?.owner?.avatar || import.meta.env.VITE_DEFAULT_AVATAR} alt="CA" className="h-11 w-11 rounded-full object-cover"
                  onError={(event) => {
                    const fallback = import.meta.env.VITE_DEFAULT_AVATAR;

                    if (event.currentTarget.src !== fallback) {
                      event.currentTarget.src = fallback;
                    }
                  }}
                />

                {/* Full name and subscribers*/}
                <div>
                  <h3 className="font-semibold">{video?.owner?.fullName}</h3>
                  <p className="text-xs text-slate-400">
                    {subscribersLoading
                      ? "Loading subscribers..."
                      : subscribersError
                        ? "Subscribers unavailable"
                        : `${subscribersCount.toLocaleString()} subscribers`
                    }
                      
                  </p>
                </div>

                {/* subscribe button */}
                <button
                  type="button"
                  onClick={handleSubscribeClick}
                  disabled={
                    subscriptionLoading ||
                    authLoading ||
                    !video?.owner?._id ||
                    String(user?._id) === String(video?.owner?._id)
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
                  <p role="alert" className="mt-2 text-sm text-red-400">
                    {subscriptionError}
                  </p>
                )}
              </div>

              {/* Video actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                >
                  <ThumbsUp size={17} />
                  Like
                </button>

                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                >
                  <Share2 size={17} />
                  Share
                </button>

                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                >
                  <ListPlus size={17} />
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-5 rounded-xl bg-slate-900 p-4">
            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              <span>125K views</span>
              <span>2 days ago</span>
              <span className="text-cyan-400">#WebDevelopment</span>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-300">
              Learn full stack web development from scratch. This video
              covers frontend development, backend development, databases,
              APIs, and everything you need to start building real-world
              applications.
            </p>

            <button
              type="button"
              className="mt-3 flex items-center gap-1 text-sm font-semibold text-cyan-400"
            >
              Show more
              <ChevronDown size={16} />
            </button>
          </div>
        </main>

        {/* Comments */}
        <aside className="min-w-0">
          <section className="mt-7">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">Comments</h2>
              <span className="text-sm text-slate-400">248</span>
            </div>

            <div className="mt-5 flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 font-semibold">
                Y
              </div>

              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="w-full border-b border-slate-700 bg-transparent pb-2 text-sm outline-none transition focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-semibold">
                A
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">Alex</span>
                  <span className="text-xs text-slate-500">1 day ago</span>
                </div>

                <p className="mt-2 text-sm text-slate-300">
                  Really helpful tutorial! Looking forward to more videos.
                </p>

                <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                  <ThumbsUp size={14} />
                  <MessageCircle size={14} />
                  Reply
                </div>
              </div>
            </div>
          </section>
        </aside>

      </div>


      {/* Recommended Videos */}
      <section className="mt-8 w-full">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Recommended Videos</h2>
            <p className="mt-1 text-sm text-slate-400">
              Discover more videos
            </p>
          </div>
        </div>

        <div className="flex gap-5 scrollbar-hide overflow-x-auto overflow-y-visible px-2 pt-3 pb-6 scroll-smooth snap-x snap-mandatory">
          {recommendedVideos.map((video) => (
            <div
              key={video.id}
              className="group w-72 shrink-0 cursor-pointer snap-start transition-all duration-300 hover:-translate-y-2"
            >
              {/* Thumbnail */}
              <div
                className={`relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br ${video.color} transition-all duration-300 group-hover:shadow-lg group-hover:shadow-cyan-500/20`}
              >
                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs">
                  {video.duration}
                </span>
              </div>

              {/* Video details */}
              <div className="mt-3">
                <h3 className="line-clamp-2 font-semibold transition-colors duration-300 group-hover:text-cyan-400">
                  {video.title}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {video.creator}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {video.views} · {video.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>


    </div>
  );
};

export default Watch;
