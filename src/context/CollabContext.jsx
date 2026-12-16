import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_POSTS, INITIAL_USERS } from '../data/mockData';

const CollabContext = createContext(null);

const STORAGE_KEY = 'collabspace_posts_v1';

export function CollabProvider({ children }) {
  const [users] = useState(INITIAL_USERS);
  const [currentUser] = useState(INITIAL_USERS[0]); // Alex Rivera (default active user)

  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial seed data
    }
    return INITIAL_POSTS;
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest'); // 'latest' | 'popular' | 'bookmarked'
  const [selectedPostId, setSelectedPostId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore storage quota errors
    }
  }, [posts]);

  const userMap = useMemo(() => {
    const map = {};
    for (const u of users) map[u.id] = u;
    return map;
  }, [users]);

  const createPost = ({ title, content, category, tags }) => {
    const newPost = {
      id: `p_${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      category,
      tags: tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
      authorId: currentUser.id,
      createdAt: new Date().toISOString(),
      likes: [],
      bookmarks: [],
      commentCount: 0,
      pinned: false,
    };
    setPosts((prev) => [newPost, ...prev]);
    return newPost;
  };

  const updatePost = (postId, updates) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              title: updates.title.trim(),
              content: updates.content.trim(),
              category: updates.category,
              tags: updates.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
              updatedAt: new Date().toISOString(),
            }
          : post
      )
    );
  };

  const deletePost = (postId) => {
    setPosts((prev) => prev.filter((post) => post.id !== postId));
    if (selectedPostId === postId) {
      setSelectedPostId(null);
    }
  };

  const toggleLike = (postId) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const alreadyLiked = post.likes.includes(currentUser.id);
        return {
          ...post,
          likes: alreadyLiked
            ? post.likes.filter((id) => id !== currentUser.id)
            : [...post.likes, currentUser.id],
        };
      })
    );
  };

  const toggleBookmark = (postId) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const alreadySaved = post.bookmarks.includes(currentUser.id);
        return {
          ...post,
          bookmarks: alreadySaved
            ? post.bookmarks.filter((id) => id !== currentUser.id)
            : [...post.bookmarks, currentUser.id],
        };
      })
    );
  };

  const filteredPosts = useMemo(() => {
    let list = [...posts];

    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (sortBy === 'bookmarked') {
      list = list.filter((p) => p.bookmarks.includes(currentUser.id));
    }

    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sortBy === 'popular') {
        return b.likes.length - a.likes.length;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return list;
  }, [posts, activeCategory, sortBy, currentUser.id]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) || null,
    [posts, selectedPostId]
  );

  const value = {
    users,
    userMap,
    currentUser,
    posts,
    filteredPosts,
    activeCategory,
    setActiveCategory,
    sortBy,
    setSortBy,
    selectedPost,
    selectedPostId,
    setSelectedPostId,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleBookmark,
  };

  return <CollabContext.Provider value={value}>{children}</CollabContext.Provider>;
}

export function useCollab() {
  const ctx = useContext(CollabContext);
  if (!ctx) throw new Error('useCollab must be used inside CollabProvider');
  return ctx;
}
