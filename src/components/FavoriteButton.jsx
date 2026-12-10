import { useFavorites } from '../context/FavoritesContext.jsx';

const HEART_PATH = 'M12 20.3S4.5 15.7 4.5 10.3A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7.5 3.3c0 5.4-7.5 10-7.5 10Z';

/*
  Кнопка избранного. На карточке это круглая кнопка-сердечко,
  на странице товара — кнопка с подписью.
*/
export default function FavoriteButton({ product, withLabel = false, className = '' }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const active = isFavorite(product.id);

    const handleClick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(product.id);
    };

    const label = active
        ? `Убрать «${product.title}» из избранного`
        : `Добавить «${product.title}» в избранное`;

    return (
        <button
            className={`favorite${withLabel ? ' favorite--labeled' : ''}${active ? ' favorite--active' : ''}${className ? ` ${className}` : ''}`}
            type="button"
            aria-label={label}
            aria-pressed={active}
            onClick={handleClick}
        >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d={HEART_PATH} />
            </svg>
            {withLabel && (
                <span>{active ? 'В избранном' : 'В избранное'}</span>
            )}
        </button>
    );
}
