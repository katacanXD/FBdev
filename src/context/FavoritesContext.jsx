import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const FAVORITES_STORAGE_KEY = 'bikes4all.favorites';
const EMPTY_FAVORITES = [];

const FavoritesContext = createContext(null);

/*
  Избранное хранится в localStorage как массив id товаров.
  Провайдер общий для карточек, страницы товара и личного кабинета.
*/
export function FavoritesProvider({ children }) {
    const [storedFavorites, setFavorites] = useLocalStorage(
        FAVORITES_STORAGE_KEY,
        EMPTY_FAVORITES
    );

    const favorites = Array.isArray(storedFavorites) ? storedFavorites : EMPTY_FAVORITES;

    const value = useMemo(() => {
        const isFavorite = (productId) => favorites.includes(productId);

        const toggleFavorite = (productId) => {
            setFavorites((currentFavorites) => {
                const current = Array.isArray(currentFavorites) ? currentFavorites : [];

                return current.includes(productId)
                    ? current.filter((id) => id !== productId)
                    : [...current, productId];
            });
        };

        const count = favorites.length;

        return { favorites, count, isFavorite, toggleFavorite };
    }, [favorites, setFavorites]);

    return (
        <FavoritesContext.Provider value={value}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = useContext(FavoritesContext);

    if (!context) {
        throw new Error('useFavorites используется вне FavoritesProvider');
    }

    return context;
}
