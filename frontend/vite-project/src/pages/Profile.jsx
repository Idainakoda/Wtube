import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { changeAvatar, changeCoverImage, updateAccount } from "../api/userApi";
import { deleteVideo, getAllVideos, getSubscribedChannels, getUserChannelSubscribers, publishVideo, toggleVideoPublish, updateVideo } from "../api/videoApi";
import { useAuth } from "../context/useAuth";
import Avatar from "../components/common/Avatar";
import VideoCard from "../components/VideoCard";
import { isUploadFileWithinLimit, UPLOAD_SIZE_LIMIT_MESSAGE } from "../utils/uploadValidation";

export default function Profile() {
  const location = useLocation();
  const { user, updateUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [videos, setVideos] = useState([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [subscribedToCount, setSubscribedToCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [creatorBusy, setCreatorBusy] = useState(false);
  const [creatorError, setCreatorError] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getAllVideos({ userId: user._id, includeUnpublished: true, limit: 50, signal: controller.signal }),
      getUserChannelSubscribers(user._id, { signal: controller.signal }),
      getSubscribedChannels(user._id, { signal: controller.signal }),
    ]).then(([videoData, subscriberData, subscriptionData]) => {
      setVideos(videoData.docs || []);
      setSubscriberCount(subscriberData.subscribersCount || 0);
      setSubscribedToCount(subscriptionData.subscribedToCount || 0);
    }).catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load profile"); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [user._id]);

  useEffect(() => {
    const targetId = location.state?.scrollTarget;
    if (!targetId) return;
    let secondFrame;
    const frame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [location.key, location.state]);

  const saveAccount = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try { const updated = await updateAccount({ fullName: fullName.trim(), email: email.trim() }); updateUser(updated); setNotice("Account details updated."); }
    catch (err) { setError(err.message || "Unable to update account"); }
    finally { setBusy(false); }
  };
  const saveImage = async (kind, file) => {
    if (!file) return;
    if (!isUploadFileWithinLimit(file)) { setError(UPLOAD_SIZE_LIMIT_MESSAGE); return; }
    setBusy(true); setError(""); setNotice("");
    try { const updated = await (kind === "avatar" ? changeAvatar(file) : changeCoverImage(file)); updateUser(updated); setNotice(`${kind === "avatar" ? "Avatar" : "Cover image"} updated.`); }
    catch (err) { setError(err.message || "Unable to upload image"); }
    finally { setBusy(false); }
  };
  const reloadVideos = async () => {
    const data = await getAllVideos({ userId: user._id, includeUnpublished: true, limit: 50 });
    setVideos(data.docs || []);
  };
  const uploadVideo = async (event) => {
    event.preventDefault();
    if (!videoFile || !thumbnail) return;
    if (!isUploadFileWithinLimit(videoFile) || !isUploadFileWithinLimit(thumbnail)) {
      setCreatorError(UPLOAD_SIZE_LIMIT_MESSAGE);
      return;
    }
    const body = new FormData();
    body.append("title", videoTitle.trim()); body.append("description", videoDescription.trim());
    body.append("videoFile", videoFile); body.append("thumbnail", thumbnail);
    setCreatorBusy(true); setCreatorError(""); setNotice("");
    try { await publishVideo(body); setVideoTitle(""); setVideoDescription(""); setVideoFile(null); setThumbnail(null); event.target.reset(); await reloadVideos(); setNotice("Video uploaded and published."); }
    catch (err) { setCreatorError(err.message || "Video upload failed"); }
    finally { setCreatorBusy(false); }
  };
  const changePublish = async (video) => {
    setCreatorBusy(true); setCreatorError("");
    try { await toggleVideoPublish(video._id); setVideos((current) => current.map((item) => item._id === video._id ? { ...item, isPublished: !item.isPublished } : item)); }
    catch (err) { setCreatorError(err.message || "Unable to change publish status"); }
    finally { setCreatorBusy(false); }
  };
  const removeVideo = async (video) => {
    if (!window.confirm(`Delete “${video.title}”?`)) return;
    setCreatorBusy(true); setCreatorError("");
    try { await deleteVideo(video._id); setVideos((current) => current.filter((item) => item._id !== video._id)); }
    catch (err) { setCreatorError(err.message || "Unable to delete video"); }
    finally { setCreatorBusy(false); }
  };
  const saveVideoDetails = async (event, video) => {
    event.preventDefault(); const form = event.currentTarget; const body = new FormData(form);
    const image = body.get("thumbnail");
    if (image?.size && !isUploadFileWithinLimit(image)) { setCreatorError(UPLOAD_SIZE_LIMIT_MESSAGE); return; }
    setCreatorBusy(true); setCreatorError("");
    try { const updated = await updateVideo(video._id, { title: body.get("title"), description: body.get("description"), thumbnail: image?.size ? image : undefined }); setVideos((current) => current.map((item) => item._id === video._id ? { ...item, ...updated } : item)); setNotice("Video details updated."); }
    catch (err) { setCreatorError(err.message || "Unable to update video"); }
    finally { setCreatorBusy(false); }
  };

  return <section className="mx-auto max-w-5xl space-y-6"><header className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900"><div className="h-40 bg-gradient-to-r from-cyan-950 via-slate-800 to-indigo-950">{user.coverImage && <img src={user.coverImage} alt="Profile cover" className="h-full w-full object-cover"/>}</div><div className="flex flex-wrap items-end gap-4 p-5"><Avatar src={user.avatar} name={user.fullName || user.username} size="h-20 w-20" className="-mt-14 ring-4 ring-slate-900"/><div className="flex-1"><h1 className="text-2xl font-bold">{user.fullName}</h1><p className="text-sm text-slate-400">@{user.username}</p></div><Link to={`/channel/${encodeURIComponent(user.username)}`} className="rounded-lg bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700">View channel</Link></div><div className="flex gap-6 px-5 pb-5 text-sm"><span><b>{subscriberCount}</b> subscribers</span><span><b>{subscribedToCount}</b> subscriptions</span></div></header>
    {(error || notice) && <p role={error ? "alert" : "status"} className={error ? "text-red-400" : "text-emerald-400"}>{error || notice}</p>}
    <div className="grid gap-6 lg:grid-cols-2"><form onSubmit={saveAccount} className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="text-lg font-semibold">Account information</h2><label className="block text-sm text-slate-300">Full name<input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="auth-input mt-1"/></label><label className="block text-sm text-slate-300">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input mt-1"/></label><p className="text-sm text-slate-500">Username: @{user.username}</p><button disabled={busy} className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">Save account</button></form>
    <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900 p-5"><h2 className="text-lg font-semibold">Profile images</h2><p className="text-sm text-slate-400">Image files must be 10 MB or smaller.</p><label className="block text-sm text-slate-300">Change avatar<input type="file" accept="image/*" disabled={busy} onChange={(e) => saveImage("avatar", e.target.files?.[0])} className="mt-2 block w-full text-sm"/></label><label className="block pt-2 text-sm text-slate-300">Change cover image<input type="file" accept="image/*" disabled={busy} onChange={(e) => saveImage("cover", e.target.files?.[0])} className="mt-2 block w-full text-sm"/></label></div></div>
    <section id="creator-monitor" className="scroll-mt-24 space-y-4"><div><h2 className="text-xl font-bold">Creator dashboard</h2><p className="mt-1 text-sm text-slate-400">Upload and manage your videos.</p></div>{creatorError && <p role="alert" className="text-red-400">{creatorError}</p>}
      <form id="creator-upload" onSubmit={uploadVideo} className="scroll-mt-24 grid gap-3 rounded-2xl border border-white/10 bg-slate-900 p-5 md:grid-cols-2"><h3 className="font-semibold md:col-span-2">Publish a video</h3><p className="text-sm text-slate-400 md:col-span-2">Video and image files must be 10 MB or smaller.</p><input required maxLength={120} value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} placeholder="Video title" className="auth-input"/><textarea required value={videoDescription} onChange={(e) => setVideoDescription(e.target.value)} placeholder="Description" rows={2} className="auth-input"/><label className="text-sm text-slate-300">Video file<input required type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="mt-2 block w-full"/></label><label className="text-sm text-slate-300">Thumbnail<input required type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} className="mt-2 block w-full"/></label><button disabled={creatorBusy} className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50 md:col-span-2">{creatorBusy ? "Working…" : "Upload video"}</button></form>
      {loading ? <p className="text-slate-400">Loading videos…</p> : videos.length === 0 ? <p className="rounded-xl bg-slate-900 p-5 text-slate-400">You haven’t uploaded videos yet.</p> : <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">{videos.map((video) => <article key={video._id} className="rounded-xl border border-white/10 bg-slate-900 p-3"><VideoCard video={video}/><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className={`text-xs ${video.isPublished ? "text-emerald-400" : "text-amber-300"}`}>{video.isPublished ? "Published" : "Unpublished"}</span><button disabled={creatorBusy} onClick={() => changePublish(video)} className="rounded bg-slate-800 px-3 py-1.5 text-xs">{video.isPublished ? "Unpublish" : "Publish"}</button><button disabled={creatorBusy} onClick={() => removeVideo(video)} className="rounded bg-rose-950 px-3 py-1.5 text-xs text-rose-300">Delete</button></div><details className="mt-3"><summary className="cursor-pointer text-sm text-cyan-300">Edit video</summary><form onSubmit={(event) => saveVideoDetails(event, video)} className="mt-3 space-y-2"><input name="title" required defaultValue={video.title} className="w-full rounded bg-slate-800 px-3 py-2 text-sm"/><textarea name="description" defaultValue={video.description} rows={3} className="w-full rounded bg-slate-800 px-3 py-2 text-sm"/><label className="block text-xs text-slate-400">Replace thumbnail<input name="thumbnail" type="file" accept="image/*" className="mt-1 block w-full"/></label><button disabled={creatorBusy} className="rounded bg-slate-700 px-3 py-2 text-sm">Save changes</button></form></details></article>)}</div>}</section>
  </section>;
}
