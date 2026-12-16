import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authAPI,
  notificationAPI,
  postAPI,
  TOKEN_KEY,
  userAPI,
} from '../services/api';

const CollabContext = createContext(null);

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (name.slice(0, 2) || 'U').toUpperCase();
};

const normalizeAuthor = (author) => {
  if (!author || typeof author !== 'object') {
    return { _id: '', name: 'Unknown User', username: 'unknown', initials: 'UU', role: 'user' };
  }
  const displayName = author.fullName || author.username || 'User';
  return {
    ...author,
    id: author._id,
    name: displayName,
    initials: getInitials(displayName),
  };
};

const normalizePost = (post) => ({
  ...post,
  id: post._id,
  category: post.category || 'general',
  tags: Array.isArray(post.tags) ? post.tags : [],
  likesCount: post.likesCount ?? 0,
  commentsCount: post.commentsCount ?? 0,
  isLiked: Boolean(post.isLiked),
  isBookmarked: Boolean(post.isBookmarked),
  author: normalizeAuthor(post.author),
});

export function CollabProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTag, setActiveTag] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest'); // 'latest' | 'popular' | 'bookmarked'
  const [page, setPage] = useState(1);

  const [selectedPostId, setSelectedPostId] = useState(null);
  const [selectedPostDetail, setSelectedPostDetail] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Hydrate authenticated user from JWT
  const refreshSession = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setCurrentUser(null);
      setAuthLoading(false);
      return;
    }

    try {
      const res = await authAPI.getMe();
      setCurrentUser(normalizeAuthor(res.data.user));
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setCurrentUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  // Fetch posts (all / filtered / bookmarked)
  const fetchPosts = useCallback(async () => {
    setLoadingPosts(true);
    setPostsError('');

    try {
      if (sortBy === 'bookmarked') {
        if (!localStorage.getItem(TOKEN_KEY)) {
          setPosts([]);
          setPagination({ page: 1, limit: 10, total: 0, totalPages: 1 });
          setLoadingPosts(false);
          return;
        }
        const res = await userAPI.getMyBookmarks({ page, limit: 10 });
        const bookmarkedPosts = (res.data.bookmarks || [])
          .filter((b) => b.post)
          .map((b) => normalizePost({ ...b.post, isBookmarked: true }));
        setPosts(bookmarkedPosts);
        setPagination(res.data.pagination || { page: 1, limit: 10, total: bookmarkedPosts.length, totalPages: 1 });
      } else {
        const res = await postAPI.getPosts({
          page,
          limit: 10,
          sort: sortBy,
          category: activeCategory !== 'all' ? activeCategory : undefined,
          tag: activeTag || undefined,
          search: searchQuery || undefined,
        });
        setPosts((res.data.posts || []).map(normalizePost));
        setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      }
    } catch (err) {
      setPostsError(err.message || 'Unable to load discussions');
    } finally {
      setLoadingPosts(false);
    }
  }, [page, sortBy, activeCategory, activeTag, searchQuery]);

  useEffect(() => {
    if (!authLoading) {
      fetchPosts();
    }
  }, [authLoading, fetchPosts]);

  // Load full selected post when selectedPostId changes
  useEffect(() => {
    if (!selectedPostId) {
      setSelectedPostDetail(null);
      return;
    }
    let active = true;
    postAPI
      .getPostById(selectedPostId)
      .then((res) => {
        if (active && res.data?.post) {
          setSelectedPostDetail(normalizePost(res.data.post));
        }
      })
      .catch(() => {
        if (active) setSelectedPostDetail(null);
      });
    return () => {
      active = false;
    };
  }, [selectedPostId]);

  // Poll notifications when authenticated
  const fetchNotifications = useCallback(async () => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const res = await notificationAPI.getNotifications({ limit: 20 });
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // Ignore transient polling failures
    }
  }, [currentUser]);

  useEffect(() => {
    fetchNotifications();
    if (!currentUser) return undefined;
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, [currentUser, fetchNotifications]);

  // Auth actions
  const login = async (credentials) => {
    const res = await authAPI.login(credentials);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    const normalized = normalizeAuthor(res.data.user);
    setCurrentUser(normalized);
    setIsAuthModalOpen(false);
    return normalized;
  };

  const register = async (payload) => {
    const res = await authAPI.register(payload);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    const normalized = normalizeAuthor(res.data.user);
    setCurrentUser(normalized);
    setIsAuthModalOpen(false);
    return normalized;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Clear local session even if already expired
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setCurrentUser(null);
      setNotifications([]);
      setUnreadCount(0);
      if (sortBy === 'bookmarked') {
        setSortBy('latest');
      }
    }
  };

  const updateProfile = async (updates) => {
    const res = await userAPI.updateMyProfile(updates);
    const normalized = normalizeAuthor(res.data.user);
    setCurrentUser(normalized);
    return normalized;
  };

  const requireAuth = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return false;
    }
    return true;
  };

  // Post actions
  const createPost = async ({ title, content, category, tags }) => {
    if (!requireAuth()) return null;
    const res = await postAPI.createPost({ title, content, category, tags });
    const created = normalizePost(res.data.post);
    setPosts((prev) => [created, ...prev]);
    return created;
  };

  const updatePost = async (postId, updates) => {
    const res = await postAPI.updatePost(postId, updates);
    const updated = normalizePost(res.data.post);
    setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
    if (selectedPostDetail?.id === postId) {
      setSelectedPostDetail(updated);
    }
    return updated;
  };

  const deletePost = async (postId) => {
    await postAPI.deletePost(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (selectedPostId === postId) {
      setSelectedPostId(null);
      setSelectedPostDetail(null);
    }
  };

  const toggleLike = async (postId) => {
    if (!requireAuth()) return;
    const target =
      posts.find((p) => p.id === postId) ||
      (selectedPostDetail?.id === postId ? selectedPostDetail : null);
    if (!target) return;

    const res = target.isLiked
      ? await postAPI.unlikePost(postId)
      : await postAPI.likePost(postId);

    const patch = (post) =>
      post.id === postId
        ? { ...post, isLiked: res.data.liked, likesCount: res.data.likesCount }
        : post;

    setPosts((prev) => prev.map(patch));
    if (selectedPostDetail?.id === postId) {
      setSelectedPostDetail((prev) => (prev ? patch(prev) : prev));
    }
  };

  const toggleBookmark = async (postId) => {
    if (!requireAuth()) return;
    const target =
      posts.find((p) => p.id === postId) ||
      (selectedPostDetail?.id === postId ? selectedPostDetail : null);
    if (!target) return;

    const nextBookmarked = !target.isBookmarked;
    if (target.isBookmarked) {
      await postAPI.removeBookmark(postId);
    } else {
      await postAPI.bookmarkPost(postId);
    }

    const patch = (post) =>
      post.id === postId ? { ...post, isBookmarked: nextBookmarked } : post;

    setPosts((prev) =>
      sortBy === 'bookmarked' && !nextBookmarked
        ? prev.filter((p) => p.id !== postId)
        : prev.map(patch)
    );
    if (selectedPostDetail?.id === postId) {
      setSelectedPostDetail((prev) => (prev ? patch(prev) : prev));
    }
  };

  const updateSelectedPostCommentCount = (postId, count) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, commentsCount: count } : p))
    );
    if (selectedPostDetail?.id === postId) {
      setSelectedPostDetail((prev) => (prev ? { ...prev, commentsCount: count } : prev));
    }
  };

  // Notification actions
  const markNotificationRead = async (notificationId) => {
    await notificationAPI.markAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllNotificationsRead = async () => {
    await notificationAPI.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const selectedPost = useMemo(() => {
    if (!selectedPostId) return null;
    return selectedPostDetail || posts.find((p) => p.id === selectedPostId) || null;
  }, [selectedPostId, selectedPostDetail, posts]);

  const value = {
    currentUser,
    authLoading,
    isAuthenticated: Boolean(currentUser),
    isAdmin: currentUser?.role === 'admin',
    isAuthModalOpen,
    setIsAuthModalOpen,
    requireAuth,
    login,
    register,
    logout,
    updateProfile,

    posts,
    loadingPosts,
    postsError,
    pagination,
    page,
    setPage,
    activeCategory,
    setActiveCategory: (cat) => {
      setPage(1);
      setActiveCategory(cat);
    },
    activeTag,
    setActiveTag: (tag) => {
      setPage(1);
      setActiveTag(tag);
    },
    searchQuery,
    setSearchQuery: (q) => {
      setPage(1);
      setSearchQuery(q);
    },
    sortBy,
    setSortBy: (sort) => {
      setPage(1);
      setSortBy(sort);
    },

    selectedPost,
    selectedPostId,
    setSelectedPostId,
    refreshPosts: fetchPosts,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleBookmark,
    updateSelectedPostCommentCount,

    notifications,
    unreadCount,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return <CollabContext.Provider value={value}>{children}</CollabContext.Provider>;
}

export function useCollab() {
  const ctx = useContext(CollabContext);
  if (!ctx) throw new Error('useCollab must be used inside CollabProvider');
  return ctx;
}
