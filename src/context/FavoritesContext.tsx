import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { favoriteApi } from '@/api/favoriteApi';
import { getErrorMessage } from '@/api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface FavoritesContextType {
  ids: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setIds([]);
      return;
    }
    favoriteApi.ids().then((r) => setIds(r.ids)).catch(() => setIds([]));
  }, [user]);

  const toggleFavorite = useCallback(
    async (id: string) => {
      if (!user) {
        toast.info('Sign in to save properties.');
        navigate('/login', { state: { from: window.location.pathname } });
        return;
      }
      const wasFav = ids.includes(id);
      setIds((prev) => (wasFav ? prev.filter((x) => x !== id) : [...prev, id])); // optimistic
      try {
        if (wasFav) await favoriteApi.remove(id);
        else await favoriteApi.add(id);
      } catch (err) {
        setIds((prev) => (wasFav ? [...prev, id] : prev.filter((x) => x !== id)));
        toast.error(getErrorMessage(err));
      }
    },
    [ids, navigate, toast, user]
  );

  const clearAll = useCallback(async () => {
    try {
      await favoriteApi.clear();
      setIds([]);
      toast.success('Favorites cleared.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [toast]);

  const value = useMemo(
    () => ({ ids, isFavorite: (id: string) => ids.includes(id), toggleFavorite, clearAll }),
    [ids, toggleFavorite, clearAll]
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
