import {
  ArrowLeft,
  Bookmark,
  Heart,
  MessageCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useCollab } from '../context/CollabContext';
import { formatRelativeTime } from '../utils/formatTime';

export default function PostDetail({ post, onEdit }) {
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
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white ${author.avatarColor}`}
            >
              {author.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {author.name}
                </span>
                {author.role !== 'Member' && (
                  <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                    {author.role}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Posted {formatRelativeTime(post.createdAt)}
                {post.updatedAt ? ' (edited)' : ''}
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

        {post.tags.length > 0 && (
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
                isLiked
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{post.likes.length} Likes</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(post.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
                isBookmarked
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isBookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`}
              />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>

          {isOwner && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(post)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
                <span>Edit</span>
              </button>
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

      {/* Comments Section Entry (Module 2) */}
      <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <MessageCircle className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-900">
          Comments &amp; Nested Replies ({post.commentCount})
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Interactive comments and threaded replies will be added in Module 2.
        </p>
      </section>
    </div>
  );
}
