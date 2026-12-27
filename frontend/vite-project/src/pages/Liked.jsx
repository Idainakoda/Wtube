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
  return <section className="wtube-page"><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-300/80">Your library</p><h1 className="text-3xl font-extrabold tracking-tight">Liked videos</h1>{error && <p role="alert" className="mt-4 text-rose-300">{error}</p>}{loading ? <p className="mt-6 text-slate-400">Loading liked videos…</p> : videos.length === 0 ? <p className="wtube-surface mt-8 rounded-2xl p-6 text-slate-400">You haven’t liked any videos yet.</p> : <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{videos.map((video) => <div key={video._id}><VideoCard video={{ ...video, owner: video.owner && { ...video.owner, fullName: video.owner.fullName || video.owner.fullname } }} /><button onClick={() => unlike(video)} disabled={busyId === video._id} className="wtube-button mt-3 rounded-lg border border-rose-300/15 bg-rose-400/5 px-3 py-1.5 text-sm text-rose-200 hover:bg-rose-400/10 disabled:opacity-50">{busyId === video._id ? "Removing…" : "Unlike"}</button></div>)}</div>}</section>;
}
