import { MessageSquarePlus, MessagesSquare } from 'lucide-react';
import { useCollab } from '../context/CollabContext';

export default function Navbar({ onNewPost }) {
  const { currentUser, setSelectedPostId } = useCollab();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setSelectedPostId(null)}
          className="flex items-center gap-2.5 text-left focus:outline-none"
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

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNewPost}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] cursor-pointer"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>New Discussion</span>
          </button>

          <div className="hidden h-6 w-px bg-slate-200 sm:block" />

          <div
            className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3"
            title={`${currentUser.name} (${currentUser.role})`}
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white ${currentUser.avatarColor}`}
            >
              {currentUser.initials}
            </div>
            <span className="hidden text-sm font-medium text-slate-700 sm:inline">
              {currentUser.name}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
