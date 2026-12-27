
import { useEffect, useState } from "react";
import { X, Plus, ListVideo } from "lucide-react";

import {
  getUserPlaylists,
  createPlaylist,
  addVideoToPlaylist,
} from "../../api/playlistApi";

const SaveVideoModal = ({ videoId, userId, onClose }) => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [creating, setCreating] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchPlaylists = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getUserPlaylists(userId, {
          signal: controller.signal,
        });

        setPlaylists(Array.isArray(result) ? result : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load playlists");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPlaylists();

    return () => controller.abort();
  }, [userId]);

  const handleSave = async (playlistId) => {
    if (savingId || creating) return;

    try {
      setSavingId(playlistId);
      setError("");
      setSuccess("");

      await addVideoToPlaylist(videoId, playlistId);

      setSuccess("Video saved successfully!");
    } catch (err) {
      setError(err.message || "Unable to save video");
    } finally {
      setSavingId(null);
    }
  };

  const handleCreatePlaylist = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName || creating || savingId) return;

    let newPlaylist;

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      // First, create the playlist.
      newPlaylist = await createPlaylist(
        trimmedName,
        "Videos saved in this playlist"
      );

      setPlaylists((previous) => [...previous, newPlaylist]);
      setName("");
      setShowCreateForm(false);
      setSuccess("Playlist created successfully!");
    } catch (err) {
      setError(err.message || "Unable to create playlist");
      setCreating(false);
      return;
    }

    // Then, add the current video to the newly created playlist.
    try {
      await addVideoToPlaylist(videoId, newPlaylist._id);

      setSuccess("Playlist created and video saved successfully!");
    } catch (err) {
      setError(
        `Playlist created, but video could not be saved: ${err.message}`
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/75 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-video-title"
        className="wtube-page wtube-surface w-full max-w-md rounded-[1.5rem] p-5 shadow-[0_30px_100px_rgba(0,0,0,0.55)]"
      >
        <div className="flex items-center justify-between">
          <h2 id="save-video-title" className="text-lg font-bold">
            Save to playlist
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 hover:bg-slate-800"
          >
            <X size={19} />
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-400">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="mt-4 text-sm text-green-400">
            {success}
          </p>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Loading playlists...
          </p>
        ) : (
          <div className="mt-5 max-h-64 space-y-2 overflow-y-auto">
            {playlists.length === 0 && (
              <p className="py-4 text-center text-sm text-slate-400">
                You haven't created any playlists yet.
              </p>
            )}

            {playlists.map((playlist) => (
              <button
                key={playlist._id}
                type="button"
                onClick={() => handleSave(playlist._id)}
                disabled={Boolean(savingId) || creating}
                className="wtube-button flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.045] p-3 text-left hover:border-teal-200/20 hover:bg-white/[0.08] disabled:opacity-50"
              >
                <span className="flex items-center gap-3">
                  <ListVideo size={19} className="text-cyan-400" />

                  <span>
                    <span className="block text-sm font-semibold">
                      {playlist.name}
                    </span>

                    <span className="text-xs text-slate-400">
                      {playlist.videos?.length || 0} videos
                    </span>
                  </span>
                </span>

                <span className="text-xs text-cyan-400">
                  {savingId === playlist._id ? "Saving..." : "Save"}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 border-t border-slate-700 pt-4">
          {!showCreateForm ? (
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="wtube-button flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200/15 bg-teal-300/5 py-3 text-sm font-semibold text-teal-100 hover:bg-teal-300/10"
            >
              <Plus size={17} />
              Create new playlist
            </button>
          ) : (
            <form onSubmit={handleCreatePlaylist} className="space-y-3">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Playlist name"
                maxLength={80}
                autoFocus
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm outline-none focus:border-cyan-500"
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!name.trim() || creating || Boolean(savingId)}
                  className="wtube-button flex-1 rounded-xl bg-gradient-to-r from-teal-300 to-cyan-300 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create and save"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SaveVideoModal;
