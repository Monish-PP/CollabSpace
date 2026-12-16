import { Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useCollab } from '../context/CollabContext';
import { adminAPI } from '../services/api';

export default function AdminModal({ isOpen, onClose }) {
  const { currentUser, refreshPosts } = useCollab();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, postsRes] = await Promise.all([
        adminAPI.getStatistics(),
        adminAPI.getUsers({ limit: 50 }),
        adminAPI.getPosts({ limit: 50 }),
      ]);
      setStats(statsRes.data.statistics);
      setUsers(usersRes.data.users || []);
      setPosts(postsRes.data.posts || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && currentUser?.role === 'admin') {
      loadAdminData();
    }
  }, [isOpen, currentUser, loadAdminData]);

  if (!isOpen || currentUser?.role !== 'admin') return null;

  const handleToggleStatus = async (user) => {
    try {
      const res = await adminAPI.updateUserStatus(user._id, !user.isActive);
      setUsers((prev) => prev.map((u) => (u._id === user._id ? res.data.user : u)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Remove this post as administrator?')) return;
    try {
      await adminAPI.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      refreshPosts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Admin Moderation</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</div>
          )}

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading platform metrics...</p>
          ) : (
            <>
              {stats && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    ['Users', stats.users?.total ?? 0],
                    ['Active', stats.users?.active ?? 0],
                    ['Posts', stats.posts ?? 0],
                    ['Comments', stats.comments ?? 0],
                    ['Bookmarks', stats.bookmarks ?? 0],
                  ].map(([label, val]) => (
                    <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="text-xl font-bold text-slate-900">{val}</p>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Users</h3>
                <div className="space-y-2">
                  {users.map((u) => (
                    <div
                      key={u._id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-sm"
                    >
                      <div>
                        <span className="font-medium text-slate-900">@{u.username}</span>{' '}
                        <span className="text-xs text-slate-500">
                          ({u.email}) · {u.role}
                        </span>
                      </div>
                      {u._id !== currentUser._id && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                            u.isActive
                              ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Recent Posts</h3>
                <div className="space-y-2">
                  {posts.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500">by @{p.author?.username}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(p._id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
