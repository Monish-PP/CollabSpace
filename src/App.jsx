import { MessageSquarePlus, X } from 'lucide-react';
import { useState } from 'react';
import AdminModal from './components/AdminModal';
import AuthModal from './components/AuthModal';
import Navbar from './components/Navbar';
import PostCard from './components/PostCard';
import PostDetail from './components/PostDetail';
import PostModal from './components/PostModal';
import ProfileModal from './components/ProfileModal';
import RightSidebar from './components/RightSidebar';
import Sidebar from './components/Sidebar';
import { CATEGORIES } from './constants/categories';
import { CollabProvider, useCollab } from './context/CollabContext';

function DiscussionWorkspace() {
  const {
    posts,
    loadingPosts,
    postsError,
    pagination,
    page,
    setPage,
    activeCategory,
    activeTag,
    setActiveTag,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    selectedPost,
    requireAuth,
    isAuthModalOpen,
    setIsAuthModalOpen,
  } = useCollab();

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const openCreateModal = () => {
    if (!requireAuth()) return;
    setEditingPost(null);
    setIsPostModalOpen(true);
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setIsPostModalOpen(true);
  };

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.id === activeCategory)?.label || 'All Discussions';

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        onNewPost={openCreateModal}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
      />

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
                      {pagination.total ?? posts.length}{' '}
                      {(pagination.total ?? posts.length) === 1 ? 'topic' : 'topics'}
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

                {(activeTag || searchQuery) && (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-500">Filters:</span>
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 cursor-pointer"
                      >
                        Search: &ldquo;{searchQuery}&rdquo; <X className="h-3 w-3" />
                      </button>
                    )}
                    {activeTag && (
                      <button
                        type="button"
                        onClick={() => setActiveTag('')}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 cursor-pointer"
                      >
                        #{activeTag} <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}

                {postsError && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {postsError}
                  </div>
                )}

                {/* Posts List */}
                {loadingPosts ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    Loading discussions...
                  </div>
                ) : posts.length === 0 ? (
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
                    {posts.map((post) => (
                      <PostCard key={post.id} post={post} onEdit={openEditModal} />
                    ))}
                  </div>
                )}

                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50 cursor-pointer"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-slate-500">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50 cursor-pointer"
                    >
                      Next
                    </button>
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
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        editingPost={editingPost}
      />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
      <AdminModal isOpen={isAdminModalOpen} onClose={() => setIsAdminModalOpen(false)} />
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
