import { Bookmark, Heart, MessageCircle, Pencil, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { useCollab } from '../context/CollabContext';
import { formatRelativeTime } from '../utils/formatTime';

export default function PostCard({ post, onEdit }) {
  const {
    currentUser,
    isAdmin,
    toggleLike,
    toggleBookmark,
    deletePost,
    setSelectedPostId,
    setActiveTag,
  } = useCollab();

  const author = post.author || { name: 'Unknown User', initials: 'UU', role: 'user' };
  const categoryLabel =
    CATEGORIES.find((c) => c.id === post.category)?.label || post.category || 'General';

  const isOwner = Boolean(currentUser && author._id === currentUser._id);
  const canModify = isOwner || isAdmin;

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
            {author.initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">{author.name}</span>
              {author.role === 'admin' && (
                <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                  Admin
                </span>
              )}
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">{formatRelativeTime(post.createdAt)}</span>
            </div>
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {categoryLabel}
        </span>
      </div>

      {/* Body */}
      <div onClick={() => setSelectedPostId(post.id)} className="mt-3 cursor-pointer">
        <h2 className="text-base font-semibold text-slate-900 transition group-hover:text-indigo-600 sm:text-lg">
          {post.title}
        </h2>
        <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {post.content}
        </p>
      </div>

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className="rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200/70 hover:text-indigo-600 cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleLike(post.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              post.isLiked ? 'bg-rose-50 text-rose-600' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{post.likesCount ?? 0}</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPostId(post.id)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{post.commentsCount ?? 0}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(post.id)}
            aria-label={post.isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              post.isBookmarked
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${post.isBookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`}
            />
            <span className="hidden sm:inline">{post.isBookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {canModify && (
          <div className="flex items-center gap-1">
            {isOwner && (
              <button
                type="button"
                onClick={() => onEdit(post)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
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
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
