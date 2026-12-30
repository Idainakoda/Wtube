import { useEffect, useRef, useState } from "react";
import FeaturedBanner from "../components/FeaturedBanner";
import VideoCard from "../components/VideoCard";
import { getAllVideos } from "../api/videoApi";
import demoVideo from "../temp/tempVideo";

const USE_DEMO_DATA = import.meta.env.VITE_USE_DEMO_DATA === "true";
const HOME_RETRY_DELAYS = [1000, 2000, 4000, 8000, 12000, 15000];
const HOME_REQUEST_TIMEOUT_MS = 15000;

const waitForRetry = (delay, signal) => new Promise((resolve, reject) => {
    if (signal.aborted){ 
        return reject(new DOMException("Request cancelled", "AbortError"));
    }
    const timeoutId = setTimeout(resolve, delay);
    signal.addEventListener("abort", () => {
        clearTimeout(timeoutId);
        reject(new DOMException("Request cancelled", "AbortError"));
    }, { once: true });
});

const isRetryableError = (error) => {
    if (error.name === "AbortError") return false;
    if (!error.status) return true;
    return error.status === 408 || error.status === 429 || error.status >= 500;
};

function Home() {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [retrying, setRetrying] = useState(false);
    const [retryAttempt, setRetryAttempt] = useState(0);
    const [manualRetry, setManualRetry] = useState(0);
    const requestRef = useRef(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchVideos = async () => {
            if (requestRef.current) return;
            const request = (async () => {
            try {
                setLoading(true);
                setError("");
                setRetrying(false);
                for (let attempt = 0; attempt <= HOME_RETRY_DELAYS.length; attempt += 1) {
                    if (controller.signal.aborted) return;
                    setRetryAttempt(attempt);
                    const attemptController = new AbortController();
                    const abortAttempt = () => attemptController.abort();
                    controller.signal.addEventListener("abort", abortAttempt, { once: true });
                    let timeoutId;
                    try {
                        const result = await Promise.race([
                            getAllVideos({ page: 1, limit: 12, sortBy: "createdAt", sortType: "desc", signal: attemptController.signal }),
                            new Promise((_, reject) => {
                                timeoutId = setTimeout(() => {
                                    attemptController.abort();
                                    const timeoutError = new Error("The video request timed out");
                                    timeoutError.status = 408;
                                    reject(timeoutError);
                                }, HOME_REQUEST_TIMEOUT_MS);
                            }),
                        ]);
                        setVideos(result.docs || []);
                        setHasMore(Boolean(result.hasNextPage));
                        setError("");
                        setRetrying(false);
                        return;
                    } catch (err) {
                        if (controller.signal.aborted || err.name === "AbortError") return;
                        const hasAnotherAttempt = attempt < HOME_RETRY_DELAYS.length;
                        if (!isRetryableError(err) || !hasAnotherAttempt) {
                            setError(err.message || "Unable to fetch videos right now. Please try again.");
                            setRetrying(false);
                            return;
                        }
                        setRetrying(true);
                        await waitForRetry(HOME_RETRY_DELAYS[attempt], controller.signal);
                    } finally {
                        clearTimeout(timeoutId);
                        controller.signal.removeEventListener("abort", abortAttempt);
                    }
                }
            } catch (err) {
                if (err.name !== "AbortError" && !controller.signal.aborted) {
                    setError(err.message || "Failed to load videos");
                    setRetrying(false);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
            })();
            requestRef.current = request;
            try { await request; } finally { if (requestRef.current === request) requestRef.current = null; }
        };

        fetchVideos();

        return () => {
            controller.abort();
            requestRef.current = null;
        };
    }, [manualRetry]);

    const loadMore = async () => {
        const nextPage = page + 1;
        setLoading(true);
        setError("");
        try {
            const result = await getAllVideos({ page: nextPage, limit: 12 });
            setVideos((current) => [...current, ...(result.docs || [])]);
            setHasMore(Boolean(result.hasNextPage));
            setPage(nextPage);
        } catch (err) {
            setError(err.message || "Failed to load more videos");
        } finally {
            setLoading(false);
        }
    };

    if (loading && videos.length === 0) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                    <p className="text-center text-gray-400">{retrying ? "Waking up the WTUBE backend... Fetching videos automatically." : retryAttempt > 0 ? "Fetching videos..." : "Fetching videos..."}</p>
            </div>
        );
    }

    const shouldUseDemo = USE_DEMO_DATA;

    const allVideos = shouldUseDemo
        ? [...videos, demoVideo]
        : videos;

    const featuredVideo = allVideos[0];

    if (allVideos.length === 0) {
        if (error) {
            return (
                <div className="flex min-h-[50vh] flex-col items-center justify-center">
                    <p className="text-white">Couldn't load videos</p>
                    <p className="mt-2 text-sm text-gray-400">{error}</p>
                    <button
                        onClick={() => { setError(""); setRetryAttempt(0); setManualRetry((count) => count + 1); }}
                        className="wtube-button mt-4 rounded-xl bg-gradient-to-r from-teal-300 to-cyan-300 px-5 py-2.5 font-bold text-slate-950"
                    >
                        Try Again
                    </button>
                </div>
            );
        }

        return (
            <div className="flex min-h-[50vh] flex-col items-center justify-center">
                <h2 className="text-xl font-bold text-white">
                    No videos available yet
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                    Published videos will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="wtube-page space-y-10">
            {error && <p role="alert" className="rounded-lg bg-red-950/50 p-3 text-sm text-red-300">{error}</p>}
            <FeaturedBanner video={featuredVideo} />

            <section>
                <h2 className="mb-5 flex items-center gap-3 text-xl font-bold text-white">
                    <span className="h-6 w-1 rounded-full bg-gradient-to-b from-teal-300 to-blue-400" />
                    Latest on Wtube
                </h2>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {allVideos.map((video) => (
                        <VideoCard key={video._id} video={video} />
                    ))}
                </div>
                {hasMore && (
                    <div className="mt-8 text-center">
                        <button type="button" onClick={loadMore} disabled={loading} className="wtube-button rounded-xl border border-white/10 bg-white/[0.06] px-5 py-3 font-semibold text-teal-100 hover:bg-white/10 disabled:opacity-50">
                            {loading ? "Loading…" : "Load more videos"}
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Home;
