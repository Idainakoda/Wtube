import { useEffect, useState } from "react";
import { getWatchHistory } from "../api/videoApi";
import VideoCard from "../components/VideoCard";

export default function History() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    getWatchHistory({ signal: controller.signal }).then(setVideos)
      .catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load history"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  return <section><h1 className="text-2xl font-bold">Watch history</h1>{loading ? <p className="mt-6 text-slate-400">Loading history…</p> : error ? <p role="alert" className="mt-6 text-red-400">{error}</p> : videos.length === 0 ? <p className="mt-8 rounded-xl bg-slate-900 p-6 text-slate-400">Your history is empty. Watching a video will add it here.</p> : <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">{videos.map((video) => <VideoCard key={video._id} video={video} />)}</div>}</section>;
}
