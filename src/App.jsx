import { MessageSquarePlus } from 'lucide-react';
import { useState } from 'react';
import Navbar from './components/Navbar';
import PostCard from './components/PostCard';
import PostDetail from './components/PostDetail';
import PostModal from './components/PostModal';
import RightSidebar from './components/RightSidebar';
import Sidebar from './components/Sidebar';
import { CollabProvider, useCollab } from './context/CollabContext';
import { CATEGORIES } from './data/mockData';

function DiscussionWorkspace() {
  const {
    filteredPosts,
    activeCategory,
    sortBy,
    setSortBy,
    selectedPost,
  } = useCollab();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const openCreateModal = () => {
    setEditingPost(null);
    setIsModalOpen(true);
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setIsModalOpen(true);
  };

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.id === activeCategory)?.label || 'All Discussions';

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onNewPost={openCreateModal} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Navigation */}
          <div className="lg:col-span-3">
            <Sidebar />
          </div>

          {/* Center Feed / Post Detail */}
          <div className="lg:col-span-6">
            {selectedPost ? (
              <PostDetail post={selectedPost} onEdit={openEditModal} />
            ) : (
              <div className="space-y-4">
                {/* Feed Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
                  <div>
                    <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                      {sortBy === 'bookmarked'
                        ? 'Bookmarked Discussions'
                        : activeCategoryLabel}
                    </h1>
                    <p className="text-xs text-slate-500">
                      {filteredPosts.length}{' '}
                      {filteredPosts.length === 1 ? 'topic' : 'topics'}
                    </p>
                  </div>

                  {sortBy !== 'bookmarked' && (
                    <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => setSortBy('latest')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                          sortBy === 'latest'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Latest
                      </button>
                      <button
                        type="button"
                        onClick={() => setSortBy('popular')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                          sortBy === 'popular'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Popular
                      </button>
                    </div>
                  )}
                </div>

                {/* Posts List */}
                {filteredPosts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <p className="text-sm font-semibold text-slate-900">
                      No discussions found here yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {sortBy === 'bookmarked'
                        ? 'Save interesting posts to revisit them quickly.'
                        : 'Start a conversation to get the discussion going!'}
                    </p>
                    {sortBy !== 'bookmarked' && (
                      <button
                        type="button"
                        onClick={openCreateModal}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 cursor-pointer"
                      >
                        <MessageSquarePlus className="h-4 w-4" />
                        <span>New Discussion</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPosts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        onEdit={openEditModal}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Discovery Sidebar */}
          <div className="hidden lg:col-span-3 lg:block">
            <RightSidebar />
          </div>
        </div>
      </main>

      <PostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingPost={editingPost}
      />
    </div>
  );
}

export default function App() {
  return (
    <CollabProvider>
      <DiscussionWorkspace />
    </CollabProvider>
  );
}
