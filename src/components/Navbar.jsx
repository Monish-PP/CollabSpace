import { Bell, LogOut, MessageSquarePlus, MessagesSquare, Search, Shield } from 'lucide-react';
import { useState } from 'react';
import { useCollab } from '../context/CollabContext';

export default function Navbar({ onNewPost, onOpenProfile, onOpenAdmin }) {
  const {
    currentUser,
    isAdmin,
    setIsAuthModalOpen,
    logout,
    setSelectedPostId,
    searchQuery,
    setSearchQuery,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCollab();

  const [showNotifications, setShowNotifications] = useState(false);

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      await markNotificationRead(item._id);
    }
    if (item.post?._id) {
      setSelectedPostId(item.post._id);
    }
    setShowNotifications(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setSelectedPostId(null)}
          className="flex shrink-0 items-center gap-2.5 text-left focus:outline-none cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <MessagesSquare className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Collab<span className="text-indigo-600">Space</span>
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Collaborative Discussions
            </span>
          </div>
        </button>

        {/* Search */}
        <div className="relative hidden max-w-sm flex-1 md:block">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSelectedPostId(null);
              setSearchQuery(e.target.value);
            }}
            placeholder="Search topics or keywords..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onNewPost}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] cursor-pointer"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span className="hidden sm:inline">New Discussion</span>
          </button>

          {currentUser ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications((v) => !v)}
                  title="Notifications"
                  className="relative rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold uppercase text-slate-500">
                        Notifications ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      <div className="max-h-72 space-y-1.5 overflow-y-auto">
                        {notifications.map((n) => (
                          <button
                            key={n._id}
                            type="button"
                            onClick={() => handleNotificationClick(n)}
                            className={`w-full rounded-xl p-2 text-left text-xs transition cursor-pointer ${
                              n.isRead ? 'hover:bg-slate-50' : 'bg-indigo-50/60 hover:bg-indigo-50'
                            }`}
                          >
                            <p className="font-medium text-slate-800">{n.message}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {new Date(n.createdAt).toLocaleString()}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  title="Admin Moderation"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 cursor-pointer"
                >
                  <Shield className="h-4 w-4" />
                  <span className="hidden lg:inline">Admin</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 hover:bg-slate-100 cursor-pointer"
                title={`${currentUser.name} (${currentUser.role})`}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                  {currentUser.initials}
                </div>
                <span className="hidden text-sm font-medium text-slate-700 sm:inline">
                  {currentUser.name}
                </span>
              </button>

              <button
                type="button"
                onClick={logout}
                title="Logout"
                className="rounded-xl p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
