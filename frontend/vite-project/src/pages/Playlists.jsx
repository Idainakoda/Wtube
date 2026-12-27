import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { addVideoToPlaylist, createPlaylist, deletePlaylist, getPlaylistById, getUserPlaylists, removeVideoFromPlaylist, updatePlaylist } from "../api/playlistApi";
import { getAllVideos } from "../api/videoApi";
import { useAuth } from "../context/useAuth";
import VideoCard from "../components/VideoCard";

export default function Playlists() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [videos, setVideos] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = async (signal) => setPlaylists(await getUserPlaylists(user._id, { signal }));
  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal).catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load playlists"); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    getAllVideos({ limit: 50, signal: controller.signal }).then((data) => setVideos(data.docs || [])).catch(() => {});
    return () => controller.abort();
  }, [user._id]);
  useEffect(() => {
    if (!selected) { setDetails(null); return; }
    const controller = new AbortController();
    getPlaylistById(selected, { signal: controller.signal }).then((data) => { setDetails(data); setName(data.name); setDescription(data.description || ""); }).catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load playlist"); });
    return () => controller.abort();
  }, [selected]);

  const run = async (action, success, shouldReloadDetails = true) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(success); await refresh(); if (selected && shouldReloadDetails) setDetails(await getPlaylistById(selected)); }
    catch (err) { setError(err.message || "Playlist action failed"); }
    finally { setBusy(false); }
  };
  const create = (event) => { event.preventDefault(); const value = name.trim(); if (!value) return; run(async () => { const created = await createPlaylist(value, description.trim()); setName(""); setDescription(""); setSelected(created._id); }, "Playlist created."); };

  return <section><div className="mb-6"><h1 className="text-2xl font-bold">Your playlists</h1><p className="mt-1 text-sm text-slate-400">Create and manage your saved videos.</p></div>
    {error && <p role="alert" className="mb-3 text-red-400">{error}</p>}{notice && <p role="status" className="mb-3 text-emerald-400">{notice}</p>}
    <div className="grid gap-6 lg:grid-cols-[minmax(230px,0.8fr)_minmax(0,2fr)]">
      <aside className="space-y-4"><form onSubmit={create} className="rounded-xl border border-white/10 bg-slate-900 p-4"><h2 className="mb-3 font-semibold">Create playlist</h2><input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="Playlist name" className="w-full rounded-lg bg-slate-800 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-500"/><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)" rows={2} className="mt-2 w-full rounded-lg bg-slate-800 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-500"/><button disabled={busy} className="mt-3 w-full rounded-lg bg-cyan-400 py-2 font-semibold text-slate-950 disabled:opacity-50">Create playlist</button></form>
      {loading ? <p className="p-4 text-slate-400">Loading playlists…</p> : playlists.length === 0 ? <p className="rounded-xl bg-slate-900 p-4 text-sm text-slate-400">No playlists yet.</p> : <nav className="space-y-2">{playlists.map((playlist) => <button key={playlist._id} aria-pressed={selected === playlist._id} onClick={() => setSelected(playlist._id)} className={`w-full rounded-xl p-4 text-left ${selected === playlist._id ? "bg-cyan-500/15 ring-1 ring-cyan-500/40" : "bg-slate-900 hover:bg-slate-800"}`}><strong className="block">{playlist.name}</strong><span className="text-sm text-slate-400">{playlist.videos?.length || 0} videos</span></button>)}</nav>}</aside>
      <div className="min-w-0">{details ? <><div className="rounded-xl border border-white/10 bg-slate-900 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{details.name}</h2><p className="mt-1 text-sm text-slate-400">{details.description}</p></div><button disabled={busy} onClick={() => run(async () => { await deletePlaylist(selected); setSelected(null); setDetails(null); }, "Playlist deleted.", false)} className="rounded-lg bg-rose-950 px-3 py-2 text-sm text-rose-300">Delete</button></div><form onSubmit={(event) => { event.preventDefault(); run(() => updatePlaylist(selected, { name, description }), "Playlist updated."); }} className="mt-4 grid gap-2 sm:grid-cols-2"><input value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg bg-slate-800 px-3 py-2"/><input value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-lg bg-slate-800 px-3 py-2"/><button disabled={busy} className="rounded-lg bg-slate-700 px-3 py-2 text-sm sm:col-span-2">Save playlist details</button></form>
      <label className="mt-4 block text-sm text-slate-300">Add a video<select defaultValue="" disabled={busy} onChange={(event) => { const videoId = event.target.value; if (videoId) run(() => addVideoToPlaylist(videoId, selected), "Video saved to playlist."); event.target.value = ""; }} className="mt-1 block w-full rounded-lg bg-slate-800 px-3 py-2"><option value="">Choose a published video</option>{videos.map((video) => <option key={video._id} value={video._id}>{video.title}</option>)}</select></label></div>
      {details.videos?.length ? <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">{details.videos.map((video) => <div key={video._id}><VideoCard video={video}/><button disabled={busy} onClick={() => run(() => removeVideoFromPlaylist(video._id, selected), "Video removed from playlist.")} className="mt-2 text-sm text-rose-300">Remove from playlist</button></div>)}</div> : <p className="mt-5 rounded-xl bg-slate-900 p-5 text-slate-400">This playlist has no videos yet.</p>}</> : <p className="rounded-xl bg-slate-900 p-6 text-slate-400">Select a playlist to manage it, or create one above. <Link to="/" className="text-cyan-400">Browse videos</Link></p>}</div>
    </div>
  </section>;
}
