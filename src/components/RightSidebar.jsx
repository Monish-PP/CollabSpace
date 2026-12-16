import { Sparkles, Tag } from 'lucide-react';
import { useMemo } from 'react';
import { useCollab } from '../context/CollabContext';

export default function RightSidebar() {
  const { posts, pagination, activeTag, setActiveTag, setSelectedPostId } = useCollab();

  const trendingTags = useMemo(() => {
    const counts = {};
    for (const post of posts) {
      for (const tag of post.tags || []) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [posts]);

  return (
    <aside className="space-y-6">
      {/* Community Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <span>Community Pulse</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Share ideas, ask thoughtful questions, and collaborate with builders across teams.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-lg font-bold text-slate-900">{pagination.total ?? posts.length}</div>
            <div className="text-xs text-slate-500">Discussions</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-lg font-bold text-slate-900">{trendingTags.length}</div>
            <div className="text-xs text-slate-500">Active Tags</div>
          </div>
        </div>
      </div>

      {/* Trending Tags */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Tag className="h-4 w-4 text-indigo-600" />
          <span>Popular Tags</span>
        </div>
        {trendingTags.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">Tags will appear as posts are added.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {trendingTags.map(([tag, count]) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedPostId(null);
                  setActiveTag(activeTag === tag ? '' : tag);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  activeTag === tag
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-200'
                }`}
              >
                <span>#{tag}</span>
                <span className="text-slate-400">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
