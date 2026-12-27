import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getAllVideos } from "../api/videoApi";
import VideoCard from "./VideoCard";

export default function VideoGridPage({ title, sortBy = "createdAt", sortType = "desc", allowSort = false }) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const selectedSort = allowSort ? (params.get("sortBy") || sortBy) : sortBy;
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getAllVideos({ page: 1, limit: 12, query, sortBy: selectedSort, sortType, signal: controller.signal })
      .then((result) => {
        setVideos(result.docs || []);
        setHasMore(Boolean(result.hasNextPage));
        setPage(1);
      })
      .catch((err) => { if (err.name !== "AbortError") setError(err.message || "Unable to load videos"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, selectedSort, sortType]);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    const nextPage = page + 1;
    setLoading(true);
    setError("");
    try {
      const result = await getAllVideos({ page: nextPage, limit: 12, query, sortBy: selectedSort, sortType });
      setVideos((current) => [...current, ...(result.docs || [])]);
      setHasMore(Boolean(result.hasNextPage));
      setPage(nextPage);
    } catch (err) { setError(err.message || "Unable to load more videos"); }
    finally { setLoading(false); }
  };

  return <section className="wtube-page">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-teal-300/80">WTUBE · Discover</p><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{query ? `Results for “${query}”` : title}</h1><p className="mt-2 text-sm text-slate-400">Find something worth watching.</p></div>
      {allowSort && <label className="text-sm font-medium text-slate-300">Sort by <select value={selectedSort} onChange={(event) => { const next = new URLSearchParams(params); next.set("sortBy", event.target.value); setParams(next); }} className="ml-2 rounded-xl border border-white/10 bg-slate-900/90 px-3 py-2.5 text-white shadow-lg transition hover:border-teal-300/30"><option value="createdAt">Newest</option><option value="views">Most viewed</option><option value="title">Title</option><option value="duration">Duration</option></select></label>}
    </div>
    {error && <p role="alert" className="mb-4 rounded-xl border border-rose-400/15 bg-rose-950/30 p-4 text-sm text-rose-200">{error}</p>}
    {loading && videos.length === 0 ? <div className="wtube-surface rounded-2xl py-14 text-center text-slate-400">Loading videos…</div> : videos.length === 0 ? <div className="wtube-surface rounded-2xl py-14 text-center text-slate-400">No videos found.</div> : <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{videos.map((video) => <VideoCard key={video._id} video={video} />)}</div>}
    {hasMore && <div className="mt-9 text-center"><button onClick={loadMore} disabled={loading} className="wtube-button rounded-xl border border-teal-200/15 bg-white/[0.06] px-6 py-3 font-semibold text-teal-100 hover:bg-teal-300/10 disabled:opacity-50">{loading ? "Loading…" : "Load more"}</button></div>}
  </section>;
}
