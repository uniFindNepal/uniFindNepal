import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const SAVED_STORAGE_KEY = 'unifindnepal_saved_v1';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [imageCredits, setImageCredits] = useState({ universities: {}, campuses: {} });
  const [savedItems, setSavedItems] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    api
      .getImageCredits()
      .then((data) => {
        if (data) setImageCredits(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
    }
  }, [savedItems]);

  const showToast = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const isSaved = useCallback(
    (routePath) => savedItems.some((item) => item.route === routePath),
    [savedItems]
  );

  const toggleSaveItem = useCallback(
    (type, title, subtitle, routePath) => {
      setSavedItems((prev) => {
        const exists = prev.some((item) => item.route === routePath);
        if (exists) {
          showToast(`Removed "${title}" from your saved list`);
          return prev.filter((item) => item.route !== routePath);
        }
        showToast(`Saved "${title}" in your browser`);
        return [...prev, { type, title, subtitle, route: routePath }];
      });
    },
    [showToast]
  );

  const removeSavedItem = useCallback((routePath) => {
    setSavedItems((prev) => prev.filter((item) => item.route !== routePath));
  }, []);

  const getPhotoMeta = useCallback(
    (type, imageKey) => {
      const key = String(imageKey || '').trim();
      const group = type === 'university' ? imageCredits.universities : imageCredits.campuses;
      const folder = type === 'university' ? 'universities' : 'campuses';
      const credit = group ? group[key] : null;
      if (credit) {
        return {
          src: credit.path,
          isEmblem: typeof credit.isEmblem === 'boolean' ? credit.isEmblem : credit.path.endsWith('.png'),
          hasCredit: true,
          ...credit
        };
      }
      return {
        src: `/images/${folder}/${encodeURIComponent(key)}.jpg`,
        isEmblem: false,
        hasCredit: false
      };
    },
    [imageCredits]
  );

  return (
    <AppContext.Provider
      value={{
        imageCredits,
        getPhotoMeta,
        savedItems,
        isSaved,
        toggleSaveItem,
        removeSavedItem,
        drawerOpen,
        setDrawerOpen,
        toasts,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
