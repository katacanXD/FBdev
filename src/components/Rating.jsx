import { formatReviews } from '../lib/format.js';

/*
  Рейтинг товара: визуальные звёзды скрыты от скринридера,
  рядом есть текстовая оценка и количество отзывов.
*/
export default function Rating({ rating, reviews, large = false }) {
    return (
        <p className={`product-card__rating${large ? ' product-card__rating--large' : ''}`}>
            <span
                className="product-card__stars"
                style={{ '--rating': rating }}
                aria-hidden="true"
            >
                ★★★★★
            </span>
            <span className="visually-hidden">Рейтинг </span>
            <span className="product-card__rating-value">{rating}</span>
            <span className="visually-hidden"> из 5, </span>
            <span className="product-card__reviews">{formatReviews(reviews)}</span>
        </p>
    );
}
