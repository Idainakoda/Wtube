
import FeaturedBanner from "../components/FeaturedBanner";
import VideoCard from "../components/VideoCard";

// Temporary sample data
const featuredVideo = {
  id: "101",
  title: "The Future of Gaming and Technology",
  description:
    "Explore the latest innovations in gaming, technology, and the digital world.",
  thumbnail:
    "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200",
};

const continueWatching = [
  {
    id: "102",
    title: "Building My First Gaming Setup",
    channel: "Tech World",
    thumbnail:
      "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600",
    duration: "18:42",
    views: "24K",
    timeAgo: "2 days ago",
  },
  {
    id: "103",
    title: "The Art of Cinematic Storytelling",
    channel: "Creative Studio",
    thumbnail:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600",
    duration: "12:30",
    views: "18K",
    timeAgo: "1 day ago",
  },
  {
    id: "104",
    title: "Exploring the World of Gaming",
    channel: "Game Central",
    thumbnail:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600",
    duration: "25:10",
    views: "52K",
    timeAgo: "5 hours ago",
  },
  {
    id: "105",
    title: "Inside a Modern Developer Workspace",
    channel: "Code Daily",
    thumbnail:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600",
    duration: "15:20",
    views: "31K",
    timeAgo: "3 days ago",
  },
];

const popularVideos = [
  {
    id: "106",
    title: "How Video Games Are Made",
    channel: "Game Developers",
    thumbnail:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600",
    duration: "20:15",
    views: "120K",
    timeAgo: "1 week ago",
  },
  {
    id: "107",
    title: "The Ultimate Tech Setup",
    channel: "Tech World",
    thumbnail:
      "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=600",
    duration: "14:32",
    views: "89K",
    timeAgo: "4 days ago",
  },
  {
    id: "108",
    title: "Exploring Digital Creativity",
    channel: "Creative Studio",
    thumbnail:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600",
    duration: "10:48",
    views: "67K",
    timeAgo: "2 days ago",
  },
  {
    id: "109",
    title: "A Journey Through Technology",
    channel: "Future Tech",
    thumbnail:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600",
    duration: "16:05",
    views: "43K",
    timeAgo: "6 days ago",
  },
];

function Home() {
  return (
    <div className="space-y-10">

      {/* Category Navigation */}
      <div className="flex flex-wrap gap-3">
        {["All", "Gaming", "Technology", "Education", "Entertainment", "Music"].map(
          (category, index) => (
            <span
              key={category}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                index === 0
                  ? "bg-teal-400 text-[#11111B]"
                  : "bg-[#20202D] text-gray-300"
              }`}
            >
              {category}
            </span>
          )
        )}
      </div>

      {/* Featured Video */}
      <FeaturedBanner video={featuredVideo} />

      {/* Continue Watching */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Continue Watching
          </h2>

          <span className="text-sm text-teal-400">
            See More →
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {continueWatching.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

      {/* Popular Videos */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Popular on Wtube
          </h2>

          <span className="text-sm text-teal-400">
            See More →
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {popularVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

    </div>
  );
}

export default Home;
