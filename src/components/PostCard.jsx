import { Bookmark, Heart, MessageCircle, Pencil, Pin, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useCollab } from '../context/CollabContext';
import { formatRelativeTime } from '../utils/formatTime';

export default function PostCard({ post, onEdit }) {
  const {
    userMap,
    currentUser,
    toggleLike,
    toggleBookmark,
    deletePost,
    setSelectedPostId,
  } = useCollab();

  const author = userMap[post.authorId] || {
    name: 'Unknown User',
    initials: 'UU',
    avatarColor: 'bg-slate-500',
    role: 'Member',
  };

  const categoryLabel =
    CATEGORIES.find((c) => c.id === post.category)?.label || post.category;

  const isLiked = post.likes.includes(currentUser.id);
  const isBookmarked = post.bookmarks.includes(currentUser.id);
  const isOwner = post.authorId === currentUser.id;

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${author.avatarColor}`}
          >
            {author.initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                {author.name}
              </span>
              {author.role !== 'Member' && (
                <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                  {author.role}
                </span>
              )}
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">
                {formatRelativeTime(post.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {post.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              <Pin className="h-3 w-3" />
              Pinned
            </span>
          )}
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {categoryLabel}
          </span>
        </div>
      </div>

      {/* Body */}
      <div
        onClick={() => setSelectedPostId(post.id)}
        className="mt-3 cursor-pointer"
      >
        <h2 className="text-base font-semibold text-slate-900 transition group-hover:text-indigo-600 sm:text-lg">
          {post.title}
        </h2>
        <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {post.content}
        </p>
      </div>

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200/70"
            >
              #{tag}
            </span>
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
              isLiked
                ? 'bg-rose-50 text-rose-600'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{post.likes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPostId(post.id)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{post.commentCount}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(post.id)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              isBookmarked
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`}
            />
            <span className="hidden sm:inline">
              {isBookmarked ? 'Saved' : 'Save'}
            </span>
          </button>
        </div>

        {isOwner && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(post)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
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
