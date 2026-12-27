import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSubscribedChannels } from "../api/videoApi";
import Avatar from "../components/common/Avatar";
import { useAuth } from "../context/useAuth";

export default function Subscriptions() {
  const { user } = useAuth();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    getSubscribedChannels(user._id, { signal: controller.signal }).then((data) => setChannels(data.subscriptions || []))
      .catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load subscriptions"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [user._id]);

  return <section className="wtube-page"><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-300/80">Your library</p><h1 className="text-3xl font-extrabold tracking-tight">Subscriptions</h1>{loading ? <p className="mt-6 text-slate-400">Loading channels…</p> : error ? <p role="alert" className="mt-6 text-rose-300">{error}</p> : channels.length === 0 ? <p className="wtube-surface mt-8 rounded-2xl p-6 text-slate-400">You haven’t subscribed to any channels yet.</p> : <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{channels.map(({ _id, channel }) => channel && <Link key={_id} to={`/channel/${encodeURIComponent(channel.username)}`} className="wtube-card flex items-center gap-4 rounded-2xl p-4"><Avatar src={channel.avatar} name={channel.fullName || channel.username} size="h-12 w-12" /><span><strong className="block">{channel.fullName || channel.username}</strong><span className="text-sm text-slate-400">@{channel.username}</span></span></Link>)}</div>}</section>;
}
