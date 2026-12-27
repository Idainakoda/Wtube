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

  return <section><h1 className="text-2xl font-bold">Subscriptions</h1>{loading ? <p className="mt-6 text-slate-400">Loading channels…</p> : error ? <p role="alert" className="mt-6 text-red-400">{error}</p> : channels.length === 0 ? <p className="mt-8 rounded-xl bg-slate-900 p-6 text-slate-400">You haven’t subscribed to any channels yet.</p> : <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{channels.map(({ _id, channel }) => channel && <Link key={_id} to={`/channel/${encodeURIComponent(channel.username)}`} className="flex items-center gap-4 rounded-xl border border-white/5 bg-slate-900 p-4 hover:bg-slate-800"><Avatar src={channel.avatar} name={channel.fullName || channel.username} size="h-12 w-12" /><span><strong className="block">{channel.fullName || channel.username}</strong><span className="text-sm text-slate-400">@{channel.username}</span></span></Link>)}</div>}</section>;
}
