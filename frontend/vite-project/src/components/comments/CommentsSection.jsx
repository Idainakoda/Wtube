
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
import Avatar from "../common/Avatar";

const CommentsSection = ({ videoId }) => {
  const { user, isLoading: authLoading, requireAuth } = useAuth();

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [expandedReplies, setExpandedReplies] = useState({});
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

  const handleReply = (comment) => {
    requireAuth(async () => {
      const trimmedContent = replyContent.trim();
      if (!trimmedContent || submitting) return;
      try {
        setSubmitting(true);
        setError("");
                        await addComment(videoId, trimmedContent, comment._id);
        setReplyingTo(null);
        setReplyContent("");
        await loadComments(1);
      } catch (err) {
        setError(err.message || "Unable to add reply");
      } finally {
        setSubmitting(false);
      }
    });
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

  const renderReply = (reply, depth = 0) => (
    <div key={reply._id} className="flex min-w-0 gap-2" style={{ marginLeft: depth ? `${Math.min(depth, 4) * 12}px` : undefined }}>
      <Avatar src={reply.owner?.avatar} name={reply.owner?.fullName || reply.owner?.username || "User"} size="h-7 w-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-200">{reply.owner?.fullName || reply.owner?.username || "User"}</span>
          <span className="text-[11px] text-slate-500">{formatDate(reply.createdAt)}</span>
        </div>
        {editingId === reply._id ? <div className="mt-2 space-y-2"><textarea value={editContent} onChange={(event) => setEditContent(event.target.value)} rows={2} className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm"/><div className="flex gap-2"><button type="button" onClick={() => handleEdit(reply._id)} className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-semibold text-slate-950">Save</button><button type="button" onClick={() => setEditingId(null)} className="rounded-full bg-slate-800 px-3 py-1 text-xs">Cancel</button></div></div> : <p className="mt-1 break-words whitespace-pre-wrap text-sm text-slate-300">{reply.content}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
          <button type="button" onClick={() => handleLike(reply._id)} className={`flex items-center gap-1 hover:text-cyan-400 ${reply.isLiked ? "text-cyan-400" : ""}`}><ThumbsUp size={13}/>{reply.likesCount || 0}</button>
          {user?._id && String(user._id) === String(reply.owner?._id) && <><button type="button" onClick={() => { setEditingId(reply._id); setEditContent(reply.content); }} className="flex items-center gap-1 hover:text-white"><Pencil size={12}/>Edit</button><button type="button" onClick={() => handleDelete(reply._id)} className="flex items-center gap-1 hover:text-red-400"><Trash2 size={12}/>Delete</button></>}
          <button type="button" onClick={() => { setReplyingTo(replyingTo === reply._id ? null : reply._id); setReplyContent(""); }} className="hover:text-white">Reply</button>
        </div>
        {replyingTo === reply._id && <div className="mt-2 space-y-2"><textarea value={replyContent} onChange={(event) => setReplyContent(event.target.value)} rows={2} placeholder="Write a reply..." className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm"/><div className="flex justify-end gap-2"><button type="button" onClick={() => setReplyingTo(null)} className="rounded-full bg-slate-800 px-3 py-1 text-xs">Cancel</button><button type="button" onClick={() => handleReply(reply)} disabled={!replyContent.trim() || submitting || authLoading} className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-semibold text-slate-950 disabled:opacity-50">Reply</button></div></div>}
        {reply.replies?.length > 0 && <div className="mt-3 space-y-3 border-l border-white/10 pl-3">{reply.replies.map((child) => renderReply(child, depth + 1))}</div>}
      </div>
    </div>
  );

  return (
    <section className="mt-7 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 sm:p-5">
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
        <Avatar src={user?.avatar} name={user?.fullName || user?.username || "User"} size="h-10 w-10 shrink-0" />

        <div className="min-w-0 flex-1">
          <textarea
            aria-label="Write a comment"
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
              className="wtube-button flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-300 to-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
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
          const replyCount = (nodes) => nodes.reduce((total, node) => total + 1 + replyCount(node.replies || []), 0);
          const totalReplies = replyCount(comment.replies || []);

          return (
            <article key={comment._id} className="group/comment flex gap-3 rounded-xl border border-transparent p-2 transition hover:border-white/[0.05] hover:bg-white/[0.02]">
              <Avatar src={comment.owner?.avatar} name={comment.owner?.fullName || comment.owner?.username || "User"} size="h-10 w-10 shrink-0" />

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
                        className="wtube-button rounded-full bg-gradient-to-r from-teal-300 to-cyan-300 px-3 py-1 text-xs font-bold text-slate-950"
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
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(replyingTo === comment._id ? null : comment._id);
                      setReplyContent("");
                    }}
                    className="hover:text-white"
                  >
                    Reply
                  </button>
                </div>
                {replyingTo === comment._id && (
                  <div className="mt-3 space-y-2">
                    <textarea
                      aria-label={`Reply to ${comment.owner?.fullName || comment.owner?.username || "comment"}`}
                      value={replyContent}
                      onChange={(event) => setReplyContent(event.target.value)}
                      rows={2}
                      placeholder="Write a reply..."
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm outline-none focus:border-cyan-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setReplyingTo(null)} className="rounded-full bg-slate-800 px-3 py-1 text-xs">Cancel</button>
                      <button type="button" onClick={() => handleReply(comment)} disabled={!replyContent.trim() || submitting || authLoading} className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-semibold text-slate-950 disabled:opacity-50">{submitting ? "Replying..." : "Reply"}</button>
                    </div>
                  </div>
                )}
                {comment.replies?.length > 0 && (
                  <div className="mt-4 min-w-0 max-w-full space-y-3 border-l border-white/10 pl-3 sm:pl-4">
                    {totalReplies <= 4 || expandedReplies[comment._id] ? comment.replies.map((reply) => renderReply(reply)) : <button type="button" onClick={() => setExpandedReplies((current) => ({ ...current, [comment._id]: true }))} className="rounded-full px-2 py-1 text-xs font-semibold text-cyan-300 hover:bg-white/5">Show {totalReplies} replies</button>}
                    {totalReplies > 4 && expandedReplies[comment._id] && <button type="button" onClick={() => setExpandedReplies((current) => ({ ...current, [comment._id]: false }))} className="rounded-full px-2 py-1 text-xs font-semibold text-cyan-300 hover:bg-white/5">Hide replies</button>}
                  </div>
                )}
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
          className="wtube-button mt-6 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load more comments"}
        </button>
      )}
    </section>
  );
};

export default CommentsSection;
