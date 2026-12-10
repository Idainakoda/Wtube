import {
  ThumbsUp,
  Share2,
  ListPlus,
  MoreHorizontal,
  Bell,
  MessageCircle,
  Play,
  Clock,
  ChevronDown,
} from "lucide-react";

const Watch = () => {
  const recommendedVideos = [
    {
      id: 1,
      title: "Building Modern Web Applications with React",
      creator: "Code Academy",
      views: "125K views",
      time: "2 days ago",
      duration: "18:42",
      color: "from-blue-600 to-cyan-500",
    },
    {
      id: 2,
      title: "Complete Backend Development Roadmap",
      creator: "Tech World",
      views: "89K views",
      time: "1 week ago",
      duration: "24:15",
      color: "from-purple-600 to-pink-500",
    },
    {
      id: 3,
      title: "Master JavaScript in One Video",
      creator: "Programming Hub",
      views: "210K views",
      time: "3 days ago",
      duration: "32:10",
      color: "from-amber-500 to-orange-600",
    },
    {
      id: 4,
      title: "MongoDB Explained for Beginners",
      creator: "Dev Simplified",
      views: "56K views",
      time: "5 days ago",
      duration: "15:30",
      color: "from-emerald-600 to-teal-500",
    },
    {
      id: 5,
      title: "MongoDB Explained for Beginners",
      creator: "Dev Simplified",
      views: "56K views",
      time: "5 days ago",
      duration: "15:30",
      color: "from-emerald-600 to-teal-500",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Main content */}
        <main className="min-w-0">

          {/* Video player */}
          <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-black">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-950 to-black" />

            <button
              type="button"
              className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"
              aria-label="Play video"
            >
              <Play size={32} fill="white" />
            </button>

            {/* Player controls - UI only */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-4 pb-3 pt-12">
              <div className="mb-3 h-1 cursor-pointer rounded-full bg-white/30">
                <div className="h-full w-[35%] rounded-full bg-cyan-500" />
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <Play size={18} />
                  <span className="text-xs text-slate-300">
                    00:00 / 18:42
                  </span>
                </div>

                <div className="flex items-center gap-4 text-slate-300">
                  <span className="text-xs">CC</span>
                  <MoreHorizontal size={20} />
                </div>
              </div>
            </div>
          </div>

          {/* Video information */}
          <div className="mt-5">
            <h1 className="text-xl font-bold sm:text-2xl">
              Complete Full Stack Web Development Roadmap
            </h1>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">

              {/* Creator information */}
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 font-bold">
                  D
                </div>

                <div>
                  <h3 className="font-semibold">Developer Academy</h3>
                  <p className="text-xs text-slate-400">
                    245K subscribers
                  </p>
                </div>

                <button
                  type="button"
                  className="ml-2 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-slate-200"
                >
                  <Bell size={15} />
                  Subscribe
                </button>
              </div>

              {/* Video actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                >
                  <ThumbsUp size={17} />
                  Like
                </button>

                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                >
                  <Share2 size={17} />
                  Share
                </button>

                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm transition hover:bg-slate-700"
                >
                  <ListPlus size={17} />
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-5 rounded-xl bg-slate-900 p-4">
            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              <span>125K views</span>
              <span>2 days ago</span>
              <span className="text-cyan-400">#WebDevelopment</span>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-300">
              Learn full stack web development from scratch. This video
              covers frontend development, backend development, databases,
              APIs, and everything you need to start building real-world
              applications.
            </p>

            <button
              type="button"
              className="mt-3 flex items-center gap-1 text-sm font-semibold text-cyan-400"
            >
              Show more
              <ChevronDown size={16} />
            </button>
          </div>
        </main>

        {/* Comments */}
        <aside className="min-w-0">
          <section className="mt-7">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">Comments</h2>
              <span className="text-sm text-slate-400">248</span>
            </div>

            <div className="mt-5 flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 font-semibold">
                Y
              </div>

              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="w-full border-b border-slate-700 bg-transparent pb-2 text-sm outline-none transition focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-semibold">
                A
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">Alex</span>
                  <span className="text-xs text-slate-500">1 day ago</span>
                </div>

                <p className="mt-2 text-sm text-slate-300">
                  Really helpful tutorial! Looking forward to more videos.
                </p>

                <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                  <ThumbsUp size={14} />
                  <MessageCircle size={14} />
                  Reply
                </div>
              </div>
            </div>
          </section>
        </aside>

      </div>


      {/* Recommended Videos */}
      <section className="mt-8 w-full">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Recommended Videos</h2>
            <p className="mt-1 text-sm text-slate-400">
              Discover more videos
            </p>
          </div>
        </div>

        <div className="flex gap-5 scrollbar-hide overflow-x-auto overflow-y-visible px-2 pt-3 pb-6 scroll-smooth snap-x snap-mandatory">
          {recommendedVideos.map((video) => (
            <div
              key={video.id}
              className="group w-72 shrink-0 cursor-pointer snap-start transition-all duration-300 hover:-translate-y-2"
            >
              {/* Thumbnail */}
              <div
                className={`relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br ${video.color} transition-all duration-300 group-hover:shadow-lg group-hover:shadow-cyan-500/20`}
              >
                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs">
                  {video.duration}
                </span>
              </div>

              {/* Video details */}
              <div className="mt-3">
                <h3 className="line-clamp-2 font-semibold transition-colors duration-300 group-hover:text-cyan-400">
                  {video.title}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {video.creator}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {video.views} · {video.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>


    </div>
  );
};

export default Watch;
