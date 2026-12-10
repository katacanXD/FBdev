import { formatRating } from '../lib/format.js';

/*
  Отзывы на странице товара: автор, звёзды и текст.
*/
export default function ReviewsList({ reviews }) {
    return (
        <div className="reviews">
            {reviews.map((review) => (
                <article className="review" key={review.id}>
                    <p className="review__header">
                        <span className="review__author">{review.author}</span>
                        <span className="review__rating">
                            <span
                                className="product-card__stars"
                                style={{ '--rating': review.rating }}
                                aria-hidden="true"
                            >
                                ★★★★★
                            </span>
                            <span className="visually-hidden">
                                Оценка {formatRating(review.rating)} из 5
                            </span>
                        </span>
                    </p>
                    <p className="review__text">{review.text}</p>
                </article>
            ))}
        </div>
    );
}
