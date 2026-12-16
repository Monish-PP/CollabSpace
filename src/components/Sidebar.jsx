import { Bookmark, Flame, Hash, LayoutGrid } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useCollab } from '../context/CollabContext';

export default function Sidebar() {
  const {
    posts,
    activeCategory,
    setActiveCategory,
    sortBy,
    setSortBy,
    setSelectedPostId,
    currentUser,
  } = useCollab();

  const bookmarkedCount = posts.filter((p) =>
    p.bookmarks.includes(currentUser.id)
  ).length;

  const getCategoryCount = (catId) => {
    if (catId === 'all') return posts.length;
    return posts.filter((p) => p.category === catId).length;
  };

  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    setSelectedPostId(null);
    if (sortBy === 'bookmarked') {
      setSortBy('latest');
    }
  };

  return (
    <aside className="space-y-6">
      {/* Quick Views */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
        <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Feed
        </p>
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSortBy('latest');
              setActiveCategory('all');
              setSelectedPostId(null);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
              sortBy === 'latest' && activeCategory === 'all'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="h-4 w-4" />
              All Topics
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {posts.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSortBy('popular');
              setSelectedPostId(null);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
              sortBy === 'popular'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Flame className="h-4 w-4" />
              Popular
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSortBy('bookmarked');
              setActiveCategory('all');
              setSelectedPostId(null);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
              sortBy === 'bookmarked'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Bookmark className="h-4 w-4" />
              Bookmarked
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {bookmarkedCount}
            </span>
          </button>
        </nav>
      </div>

      {/* Categories */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
        <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Categories
        </p>
        <nav className="space-y-1">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id && sortBy !== 'bookmarked';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Hash className="h-4 w-4 opacity-70" />
                  {cat.label}
                </span>
                <span className="text-xs text-slate-400">
                  {getCategoryCount(cat.id)}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
