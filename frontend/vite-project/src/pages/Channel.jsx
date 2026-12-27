import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getChannelProfile, getAllVideos, getUserChannelSubscribers, toggleSubscription } from "../api/videoApi";
import { useAuth } from "../context/useAuth";
import Avatar from "../components/common/Avatar";
import VideoCard from "../components/VideoCard";

export default function Channel() {
  const { username } = useParams();
  const { user, requireAuth, isLoading: authLoading } = useAuth();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [subscribersCount, setSubscribersCount] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    getChannelProfile(username, { signal: controller.signal }).then(async (profile) => {
      setChannel(profile); setSubscribersCount(profile.subscriberCount || 0); setSubscribed(Boolean(profile.isSubscribed));
      const [videoData, subscriberData] = await Promise.all([
        getAllVideos({ userId: profile._id, limit: 50, signal: controller.signal }),
        getUserChannelSubscribers(profile._id, { signal: controller.signal }),
      ]);
      setVideos(videoData.docs || []);
      setSubscribersCount(subscriberData.subscribersCount ?? profile.subscriberCount ?? 0);
      setSubscribed(Boolean(profile.isSubscribed || (user?._id && subscriberData.subscribers?.some((entry) => String(entry.subscriber?._id || entry.subscriber) === String(user._id)))));
    }).catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load channel"); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [username, user?._id]);

  const handleToggle = () => requireAuth(async () => {
    if (!channel || busy) return;
    setBusy(true); setError("");
    try { const result = await toggleSubscription(channel._id); setSubscribed(result.subscribed); setSubscribersCount((count) => Math.max(0, count + (result.subscribed ? 1 : -1))); }
    catch (err) { setError(err.message || "Unable to update subscription"); }
    finally { setBusy(false); }
  });

  if (loading) return <p className="py-12 text-center text-slate-400">Loading channel…</p>;
  if (error && !channel) return <p role="alert" className="rounded-xl bg-red-950/40 p-5 text-red-300">{error}</p>;
  return <section className="wtube-page mx-auto max-w-6xl"><header className="wtube-surface overflow-hidden rounded-[1.6rem]"><div className="relative h-44 bg-gradient-to-r from-teal-950 via-slate-800 to-indigo-950"><div className="absolute inset-0 bg-gradient-to-t from-[#101019]/70 to-transparent"/>{channel?.coverImage && <img src={channel.coverImage} alt="Channel cover" className="h-full w-full object-cover"/>}</div><div className="flex flex-wrap items-end gap-4 p-5 sm:p-7"><Avatar src={channel?.avatar} name={channel?.fullName || username} size="h-20 w-20" className="-mt-14 ring-4 ring-slate-900"/><div className="flex-1"><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{channel?.fullName || username}</h1><p className="text-sm text-slate-400">@{channel?.username || username}</p><p className="mt-2 text-sm text-slate-300"><span className="font-semibold text-white">{subscribersCount.toLocaleString()}</span> subscribers <span className="mx-1 text-slate-600">·</span> {channel?.channelsSubscribedToCount || 0} subscriptions</p></div>{user?._id === channel?._id ? <Link to="/profile" className="wtube-button rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-white hover:bg-white/10">Manage channel</Link> : <button onClick={handleToggle} disabled={authLoading || busy} className="wtube-button rounded-full bg-gradient-to-r from-teal-300 to-cyan-300 px-5 py-2.5 font-bold text-slate-950 disabled:opacity-50">{busy ? "Please wait…" : subscribed ? "Subscribed" : "Subscribe"}</button>}</div></header>
    {error && channel && <p role="alert" className="mt-4 text-rose-300">{error}</p>}<h2 className="mb-4 mt-8 flex items-center gap-3 text-xl font-bold"><span className="h-5 w-1 rounded-full bg-teal-300"/>Videos</h2>{videos.length === 0 ? <p className="wtube-surface rounded-2xl p-5 text-slate-400">This channel hasn’t published videos yet.</p> : <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{videos.map((video) => <VideoCard key={video._id} video={video}/>)}</div>}</section>;
}
