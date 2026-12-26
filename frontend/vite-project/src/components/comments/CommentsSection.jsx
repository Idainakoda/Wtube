
import { useCallback, useEffect, useState } from "react";
import { ThumbsUp, Pencil, Trash2, Send, X } from "lucide-react";
import {
  getVideoComments,
  addComment,
  updateComment,
  deleteComment,
  toggleCommentLike,
} from "../../api/commentApi";
import { useAuth } from "../../context/useAuth";

const CommentsSection = ({ videoId }) => {
  const { user, isLoading: authLoading, requireAuth } = useAuth();

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadComments = useCallback(async (pageNumber = 1) => {
    try {
      setLoading(true);
      setError("");

      const result = await getVideoComments(videoId, pageNumber, 10);

      const fetchedComments = result.docs || [];

      setComments((previous) =>
        pageNumber === 1
          ? fetchedComments
          : [...previous, ...fetchedComments]
      );

      setPage(pageNumber);
      setHasMore(Boolean(result.hasNextPage));
    } catch (err) {
      setError(err.message || "Unable to load comments");
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    setComments([]);
    setPage(1);
    loadComments(1);
  }, [loadComments]);

  const handleAddComment = async () => {
    const trimmedContent = content.trim();

    if (!trimmedContent || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      await addComment(videoId, trimmedContent);
      setContent("");

      // Reload page one so the new comment appears at the top.
      await loadComments(1);
    } catch (err) {
      setError(err.message || "Unable to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddClick = () => {
    requireAuth(() => handleAddComment());
  };

  const handleEdit = async (commentId) => {
    const trimmedContent = editContent.trim();

    if (!trimmedContent) return;

    try {
      setError("");
      await updateComment(commentId, trimmedContent);
      setEditingId(null);
      setEditContent("");
      await loadComments(1);
    } catch (err) {
      setError(err.message || "Unable to update comment");
    }
  };

  const handleDelete = async (commentId) => {
    const confirmed = window.confirm("Delete this comment?");

    if (!confirmed) return;

    try {
      setError("");
      await deleteComment(commentId);
      await loadComments(1);
    } catch (err) {
      setError(err.message || "Unable to delete comment");
    }
  };

  const handleLike = (commentId) => {
    requireAuth(async () => {
      try {
        const result = await toggleCommentLike(commentId);

        setComments((previous) =>
          previous.map((comment) =>
            comment._id === commentId
              ? {
                  ...comment,
                  isLiked: result.liked,
                  likesCount: Math.max(
                    0,
                    (comment.likesCount || 0) +
                      (result.liked ? 1 : -1)
                  ),
                }
              : comment
          )
        );
      } catch (err) {
        setError(err.message || "Unable to update like");
      }
    });
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <section className="mt-7">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">
          Comments
          <span className="ml-2 text-sm font-normal text-slate-400">
            {comments.length}
          </span>
        </h2>
      </div>

      {/* Add comment */}
      <div className="mt-5 flex gap-3">
        <img
          src={user?.avatar || import.meta.env.VITE_DEFAULT_AVATAR}
          alt=""
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />

        <div className="min-w-0 flex-1">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey
              ) {
                event.preventDefault();
                handleAddClick();
              }
            }}
            placeholder={
              user ? "Add a comment..." : "Sign in to comment..."
            }
            rows={2}
            className="w-full resize-none border-b border-slate-700 bg-transparent pb-2 text-sm outline-none focus:border-cyan-500"
          />

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={handleAddClick}
              disabled={!content.trim() || submitting || authLoading}
              className="flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={14} />
              {submitting ? "Posting..." : "Comment"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Comment list */}
      <div className="mt-6 space-y-6">
        {loading && comments.length === 0 && (
          <p className="text-sm text-slate-400">Loading comments...</p>
        )}

        {!loading && comments.length === 0 && !error && (
          <p className="text-sm text-slate-400">
            No comments yet. Be the first to comment.
          </p>
        )}

        {comments.map((comment) => {
          const isOwner =
            user?._id &&
            String(user._id) === String(comment.owner?._id);

          return (
            <article key={comment._id} className="flex gap-3">
              <img
                src={
                  comment.owner?.avatar ||
                  import.meta.env.VITE_DEFAULT_AVATAR
                }
                alt=""
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    {comment.owner?.fullName ||
                      comment.owner?.username ||
                      "User"}
                  </span>

                  <span className="text-xs text-slate-500">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>

                {editingId === comment._id ? (
                  <div className="mt-2">
                    <textarea
                      value={editContent}
                      onChange={(event) =>
                        setEditContent(event.target.value)
                      }
                      rows={2}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm outline-none focus:border-cyan-500"
                    />

                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(comment._id)}
                        className="rounded-full bg-cyan-500 px-3 py-1 text-xs font-semibold text-slate-950"
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 text-xs"
                      >
                        <X size={12} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                    {comment.content}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={() => handleLike(comment._id)}
                    className={`flex items-center gap-1 transition hover:text-cyan-400 ${
                      comment.isLiked ? "text-cyan-400" : ""
                    }`}
                  >
                    <ThumbsUp size={14} />
                    {comment.likesCount || 0}
                  </button>

                  {isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditContent(comment.content);
                        }}
                        className="flex items-center gap-1 hover:text-white"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(comment._id)}
                        className="flex items-center gap-1 hover:text-red-400"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore && (
        <button
          type="button"
          onClick={() => loadComments(page + 1)}
          disabled={loading}
          className="mt-6 rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load more comments"}
        </button>
      )}
    </section>
  );
};

export default CommentsSection;
