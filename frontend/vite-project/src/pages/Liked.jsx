import { useEffect, useState } from "react";
import { getLikedVideos, toggleVideoLike } from "../api/likeApi";
import VideoCard from "../components/VideoCard";

export default function Liked() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const load = async (signal) => {
    const data = await getLikedVideos({ signal });
    return (data.likeVideo || []).map((entry) => entry.video).filter(Boolean);
  };
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(setVideos).catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load liked videos"); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const unlike = async (video) => {
    setBusyId(video._id); setError("");
    try { await toggleVideoLike(video._id); setVideos((current) => current.filter((item) => item._id !== video._id)); }
    catch (err) { setError(err.message || "Unable to unlike video"); }
    finally { setBusyId(""); }
  };
  return <section><h1 className="text-2xl font-bold">Liked videos</h1>{error && <p role="alert" className="mt-4 text-red-400">{error}</p>}{loading ? <p className="mt-6 text-slate-400">Loading liked videos…</p> : videos.length === 0 ? <p className="mt-8 rounded-xl bg-slate-900 p-6 text-slate-400">You haven’t liked any videos yet.</p> : <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">{videos.map((video) => <div key={video._id}><VideoCard video={{ ...video, owner: video.owner && { ...video.owner, fullName: video.owner.fullName || video.owner.fullname } }} /><button onClick={() => unlike(video)} disabled={busyId === video._id} className="mt-2 text-sm text-rose-300 hover:text-rose-200 disabled:opacity-50">{busyId === video._id ? "Removing…" : "Unlike"}</button></div>)}</div>}</section>;
}
