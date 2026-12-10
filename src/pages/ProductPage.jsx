import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FavoriteButton from '../components/FavoriteButton.jsx';
import ProductSpecs from '../components/ProductSpecs.jsx';
import Rating from '../components/Rating.jsx';
import ReviewsList from '../components/ReviewsList.jsx';
import { ErrorState, LoadingState } from '../components/StateMessage.jsx';
import { productReviews } from '../data/reviews.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useProduct } from '../hooks/useProducts.js';
import {
    calculateFinalPrice,
    formatPrice,
    getProductBadges
} from '../lib/format.js';

/*
  Страница товара. В исходном сайте это была отдельная product.html,
  посвящённая фаре; данные по-прежнему берутся из каталога по id,
  поэтому цены и описание не дублируются в разметке.
*/
const PRODUCT_ID = 'fara-2009';
const FALLBACK_TITLE = 'Фара круглая в комплекте';
const IMAGE_SIZES = '(min-width: 900px) 520px, 92vw';

export default function ProductPage() {
    const { product, isLoading, error, reload } = useProduct(PRODUCT_ID);

    usePageMeta(
        product ? `${product.title} — Bikes4all` : `${FALLBACK_TITLE} — Bikes4all`,
        product
            ? `${product.title} для Yamaha YBR 125 — Bikes4all.`
            : 'Фара круглая в комплекте для Yamaha YBR 125 — Bikes4all.'
    );

    const pageTitle = product?.title || FALLBACK_TITLE;
    const badges = product ? getProductBadges(product) : [];
    const finalPrice = product
        ? calculateFinalPrice(product.price, product.discountPercent)
        : 0;
    const hasDiscount = product ? product.discountPercent > 0 : false;

    return (
        <>
            <Breadcrumbs items={[
                { label: 'Главная', to: '/' },
                { label: 'Каталог', to: '/catalog' },
                { label: pageTitle }
            ]} />

            {isLoading && (
                <section className="section">
                    <LoadingState text="Загружаем товар…" />
                </section>
            )}

            {!isLoading && error && (
                <section className="section">
                    <ErrorState message={error} onRetry={reload} />
                    <p>
                        <Link to="/catalog">Вернуться в каталог</Link>
                    </p>
                </section>
            )}

            {!isLoading && !error && product && (
                <>
                    <section className="section">
                        <article className="product-detail">
                            <div className="product-detail__media">
                                {badges.length > 0 && (
                                    <div className="product-card__badges">
                                        {badges.map((badge) => (
                                            <span
                                                className={`product-card__badge${badge.modifier}`}
                                                key={badge.label}
                                            >
                                                {badge.label}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <picture className="product-card__media">
                                    <source
                                        type="image/webp"
                                        srcSet={product.webpSrcSet}
                                        sizes={IMAGE_SIZES}
                                    />
                                    <img
                                        className="product-card__photo product-card__photo--large"
                                        src={product.image}
                                        srcSet={product.imageSrcSet}
                                        sizes={IMAGE_SIZES}
                                        alt={product.alt}
                                        width={product.imageWidth}
                                        height={product.imageHeight}
                                        decoding="async"
                                    />
                                </picture>
                            </div>

                            <div className="product-detail__info">
                                <p className="hero__eyebrow">Запчасти Yamaha YBR 125</p>
                                <h1 className="product-detail__title">{product.title}</h1>

                                <Rating
                                    rating={product.rating}
                                    reviews={product.reviews}
                                    large
                                />

                                <p className="product-detail__description">
                                    {product.detailDescription || product.description}
                                </p>

                                <p className="product-detail__price">
                                    {hasDiscount && (
                                        <s className="product-detail__price-old">
                                            <span className="visually-hidden">Старая цена: </span>
                                            {formatPrice(product.price)}
                                        </s>
                                    )}
                                    {' '}
                                    <span>{formatPrice(finalPrice)}</span>
                                </p>

                                <div className="product-detail__actions">
                                    <Link className="button button--primary" to="/order">
                                        Оформить заявку
                                    </Link>
                                    <FavoriteButton
                                        product={product}
                                        withLabel
                                        className="product-detail__favorite"
                                    />
                                    <Link className="button button--secondary" to="/catalog">
                                        Вернуться в каталог
                                    </Link>
                                </div>
                            </div>
                        </article>
                    </section>

                    <section className="section" aria-labelledby="product-specs-title">
                        <h2 className="section__title" id="product-specs-title">Характеристики</h2>
                        <ProductSpecs product={product} />
                    </section>

                    <section className="section">
                        <h2 className="section__title">Отзывы</h2>
                        <ReviewsList reviews={productReviews} />
                    </section>
                </>
            )}
        </>
    );
}
