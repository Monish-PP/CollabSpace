import {
  ArrowLeft,
  Bookmark,
  Heart,
  MessageCircle,
  Pencil,
  Reply,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES } from '../constants/categories';
import { useCollab } from '../context/CollabContext';
import { commentAPI } from '../services/api';
import { formatRelativeTime } from '../utils/formatTime';

function CommentItem({ comment, onReply, onEdit, onDelete }) {
  const { currentUser, isAdmin, requireAuth } = useCollab();
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [busy, setBusy] = useState(false);

  const isOwner = Boolean(currentUser && comment.author?._id === currentUser._id);
  const canModify = isOwner || isAdmin;

  const submitReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setBusy(true);
    try {
      await onReply(comment._id, replyText.trim());
      setReplyText('');
      setReplying(false);
    } finally {
      setBusy(false);
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    setBusy(true);
    try {
      await onEdit(comment._id, editText.trim());
      setEditing(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="text-xs text-slate-500">
            <span className="font-semibold text-slate-900">
              {comment.author?.fullName || comment.author?.username || 'User'}
            </span>{' '}
            <span>@{comment.author?.username}</span> ·{' '}
            <span>{formatRelativeTime(comment.createdAt)}</span>
          </div>

          {canModify && (
            <div className="flex items-center gap-2 text-xs">
              {isOwner && (
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 cursor-pointer"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
              )}
              <button
                type="button"
                onClick={() => onDelete(comment._id)}
                className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <form onSubmit={submitEdit} className="mt-2 space-y-2">
            <textarea
              rows={2}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="whitespace-pre-line text-sm text-slate-700">{comment.content}</p>
        )}

        {!editing && (
          <button
            type="button"
            onClick={() => {
              if (!requireAuth()) return;
              setReplying((v) => !v);
            }}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            <Reply className="h-3.5 w-3.5" /> Reply
          </button>
        )}

        {replying && (
          <form onSubmit={submitReply} className="mt-2 space-y-2">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white cursor-pointer"
              >
                Post Reply
              </button>
              <button
                type="button"
                onClick={() => setReplying(false)}
                className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {comment.replies?.length > 0 && (
        <div className="ml-4 space-y-3 border-l-2 border-slate-200 pl-4">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PostDetail({ post, onEdit }) {
  const {
    currentUser,
    isAdmin,
    requireAuth,
    setIsAuthModalOpen,
    toggleLike,
    toggleBookmark,
    deletePost,
    setSelectedPostId,
    updateSelectedPostCommentCount,
  } = useCollab();

  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const author = post.author || { name: 'Unknown User', initials: 'UU', role: 'user' };
  const categoryLabel =
    CATEGORIES.find((c) => c.id === post.category)?.label || post.category || 'General';

  const isOwner = Boolean(currentUser && author._id === currentUser._id);
  const canModify = isOwner || isAdmin;

  const loadComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const res = await commentAPI.getPostComments(post.id);
      setComments(res.data.comments || []);
      if (typeof res.data.total === 'number') {
        updateSelectedPostCommentCount(post.id, res.data.total);
      }
    } catch (err) {
      setCommentError(err.message || 'Unable to load comments');
    } finally {
      setLoadingComments(false);
    }
  }, [post.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!requireAuth() || !commentText.trim()) return;
    setSubmitting(true);
    setCommentError('');
    try {
      await commentAPI.addComment(post.id, commentText.trim());
      setCommentText('');
      await loadComments();
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (commentId, content) => {
    await commentAPI.replyToComment(commentId, content);
    await loadComments();
  };

  const handleEditComment = async (commentId, content) => {
    await commentAPI.updateComment(commentId, content);
    await loadComments();
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment and its replies?')) return;
    await commentAPI.deleteComment(commentId);
    await loadComments();
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setSelectedPostId(null)}
        className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to discussions</span>
      </button>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              {author.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">{author.name}</span>
                {author.role === 'admin' && (
                  <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Posted {formatRelativeTime(post.createdAt)}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {categoryLabel}
          </span>
        </div>

        <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {post.title}
        </h1>

        <div className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
          {post.content}
        </div>

        {post.tags?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleLike(post.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
                post.isLiked
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{post.likesCount ?? 0} Likes</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(post.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
                post.isBookmarked
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${post.isBookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`}
              />
              <span>{post.isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>

          {canModify && (
            <div className="flex items-center gap-2">
              {isOwner && (
                <button
                  type="button"
                  onClick={() => onEdit(post)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                  <span>Edit</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Delete this discussion post?')) {
                    deletePost(post.id);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </article>

      {/* Interactive Comments & Nested Replies */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">
            Comments &amp; Nested Replies ({post.commentsCount ?? 0})
          </h3>
        </div>

        {commentError && (
          <div className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">
            {commentError}
          </div>
        )}

        {currentUser ? (
          <form onSubmit={handleAddComment} className="rounded-2xl border border-slate-200 bg-white p-4">
            <textarea
              rows={3}
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share your thoughts or reply to this discussion..."
              className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Posting...' : 'Add Comment'}
              </button>
            </div>
          </form>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              Sign in
            </button>{' '}
            to join the conversation.
          </div>
        )}

        {loadingComments ? (
          <p className="py-6 text-center text-sm text-slate-500">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            No comments yet. Be the first to respond!
          </p>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                onReply={handleReply}
                onEdit={handleEditComment}
                onDelete={handleDeleteComment}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
