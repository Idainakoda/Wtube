import { useEffect, useState } from "react";
import FeaturedBanner from "../components/FeaturedBanner";
import VideoCard from "../components/VideoCard";
import { getAllVideos } from "../api/videoApi";
import demoVideo from "../temp/tempVideo";

const USE_DEMO_DATA = import.meta.env.VITE_USE_DEMO_DATA === "true";

function Home() {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [apiUnavailable, setApiUnavailable] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        const fetchVideos = async () => {
            try {
                setLoading(true);
                setError("");
                setApiUnavailable(false);

                const result = await getAllVideos({
                    signal: controller.signal
                });

                setVideos(result.docs || []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setApiUnavailable(true);
                    setError(err.message || "Failed to load videos");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchVideos();

        return () => controller.abort();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <p className="text-gray-400">Loading videos...</p>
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
                        onClick={() => window.location.reload()}
                        className="mt-4 rounded-lg bg-teal-400 px-5 py-2 text-black"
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
        <div className="space-y-10">
            <FeaturedBanner video={featuredVideo} />

            <section>
                <h2 className="mb-5 text-xl font-bold text-white">
                    Latest on Wtube
                </h2>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {allVideos.map((video) => (
                        <VideoCard key={video._id} video={video} />
                    ))}
                </div>
            </section>
        </div>
    );
}

export default Home;
