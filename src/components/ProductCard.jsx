import { Link } from 'react-router-dom';
import {
    calculateFinalPrice,
    formatPrice,
    getProductBadges
} from '../lib/format.js';
import FavoriteButton from './FavoriteButton.jsx';
import Rating from './Rating.jsx';

const CARD_SIZES = '(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 46vw';

/*
  Карточка товара. Используется и на главной, и в каталоге:
  на главной есть кнопка «Заказать» (открывает диалог),
  в каталоге — только «Подробнее».
*/
export default function ProductCard({
    product,
    showOrderButton = false,
    onOrder,
    index = 0
}) {
    const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
    const hasDiscount = product.discountPercent > 0;

    const cardClassName = [
        'product-card',
        product.isFeatured ? 'product-card--featured' : '',
        hasDiscount ? 'product-card--discount' : ''
    ].filter(Boolean).join(' ');

    const badges = getProductBadges(product);

    return (
        <article
            className={cardClassName}
            style={{ '--card-index': index }}
        >
            <FavoriteButton
                product={product}
                className="product-card__favorite"
            />

            {badges.length > 0 && (
                <div className="product-card__badges">
                    {badges.map((badge) => (
                        <span className={`product-card__badge${badge.modifier}`} key={badge.label}>
                            {badge.label}
                        </span>
                    ))}
                </div>
            )}

            <picture className="product-card__media">
                <source type="image/webp" srcSet={product.webpSrcSet} sizes={CARD_SIZES} />
                <img
                    className="product-card__photo"
                    src={product.image}
                    srcSet={product.imageSrcSet}
                    sizes={CARD_SIZES}
                    alt={product.alt}
                    width={product.imageWidth}
                    height={product.imageHeight}
                    loading="lazy"
                    decoding="async"
                />
            </picture>

            <h3 className="product-card__title">{product.title}</h3>

            <Rating rating={product.rating} reviews={product.reviews} />

            <p className="product-card__description">{product.description}</p>

            <p className="product-card__price">
                {hasDiscount && (
                    <s className="product-card__price-old">
                        <span className="visually-hidden">Старая цена: </span>
                        {formatPrice(product.price)}
                    </s>
                )}
                {' '}
                <span>{formatPrice(finalPrice)}</span>
            </p>

            {showOrderButton ? (
                <div className="product-card__actions">
                    <button
                        className="button button--primary product-card__button"
                        type="button"
                        onClick={() => onOrder?.(product)}
                    >
                        Заказать
                    </button>
                    <Link className="button button--secondary" to="/product">
                        Подробнее
                    </Link>
                </div>
            ) : (
                <Link className="button button--primary product-card__button" to="/product">
                    Подробнее
                </Link>
            )}
        </article>
    );
}
