import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import FeatureList from '../components/FeatureList.jsx';
import OrderDialog from '../components/OrderDialog.jsx';
import ProductList from '../components/ProductList.jsx';
import { ErrorState, LoadingState } from '../components/StateMessage.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useProducts } from '../hooks/useProducts.js';
import {
    calculateDiscount,
    calculateFinalPrice,
    createProductSummary,
    formatPrice,
    getProductStatus
} from '../lib/format.js';

const HOME_FEATURES = [
    {
        title: 'Подбор по модели',
        text: 'Уточняем год выпуска и версию мотоцикла, чтобы деталь подошла без доработок.'
    },
    {
        title: 'Наличие на складе',
        text: 'Ходовые позиции есть в наличии, сроки поставки под заказ сообщаем до оплаты.'
    },
    {
        title: 'Доставка по России',
        text: 'Отправляем Почтой России и транспортными компаниями, упаковываем хрупкие детали отдельно.'
    },
    {
        title: 'Проверка комплектации',
        text: 'Перед отправкой сверяем крепёж и разъёмы, прикладываем фото фактического комплекта.'
    }
];

const PROMO_PRODUCT_ID = 'fara-2009';

export default function HomePage() {
    usePageMeta(
        'Bikes4all — запчасти для Yamaha YBR 125',
        'Запчасти для Yamaha YBR 125: оптика, зеркала, пластик и детали двигателя. Подбор по модели и году, доставка по России.'
    );

    const { products, isLoading, error, reload } = useProducts();
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isSuccessVisible, setIsSuccessVisible] = useState(false);
    const dialogRef = useRef(null);
    const successRef = useRef(null);

    const popularProducts = products.slice(0, 6);
    const promoProduct = products.find((product) => product.id === PROMO_PRODUCT_ID)
        || products[0]
        || null;

    useEffect(() => {
        if (isSuccessVisible) {
            successRef.current?.focus();
        }
    }, [isSuccessVisible]);

    /*
      Расчёты спецпредложения выводятся в консоль — это требование КР №4
      сохранено и в React-версии.
    */
    useEffect(() => {
        if (!promoProduct) {
            return;
        }

        const discountValue = calculateDiscount(promoProduct.price, promoProduct.discountPercent);
        const finalPrice = calculateFinalPrice(promoProduct.price, promoProduct.discountPercent);
        const summary = createProductSummary(promoProduct);
        const isDiscounted = promoProduct.discountPercent > 0;
        const canOrder = promoProduct.price > 0 && promoProduct.isAvailable === true;

        console.log('Товар в спецпредложении:', promoProduct);
        console.table(promoProduct);
        console.log('formatPrice:', formatPrice(promoProduct.price));
        console.log('calculateDiscount:', discountValue);
        console.log('calculateFinalPrice:', finalPrice);
        console.log('getProductStatus:', getProductStatus(promoProduct));
        console.log('createProductSummary:', summary);
        console.log('Есть скидка:', isDiscounted, '| Можно заказать:', canOrder);
    }, [promoProduct]);

    const openOrderDialog = (product) => {
        setSelectedProduct(product);

        if (dialogRef.current && !dialogRef.current.open) {
            dialogRef.current.showModal();
        }
    };

    const closeOrderDialog = () => {
        if (dialogRef.current?.open) {
            dialogRef.current.close();
        }
    };

    const promoDiscount = promoProduct
        ? calculateDiscount(promoProduct.price, promoProduct.discountPercent)
        : 0;
    const promoFinalPrice = promoProduct
        ? calculateFinalPrice(promoProduct.price, promoProduct.discountPercent)
        : 0;

    return (
        <>
            <section className="hero">
                <div className="hero__content">
                    <p className="hero__eyebrow">Bikes4all — каталог запчастей</p>
                    <h1 className="hero__title">
                        Запчасти для <span className="hero__title-accent">Yamaha YBR&nbsp;125</span>
                    </h1>
                    <p className="hero__lead">
                        Оптика, зеркала, пластик и детали двигателя. Подбираем по модели
                        и году выпуска, сверяем комплектацию и отправляем заказ
                        в любой регион.
                    </p>
                    <div className="hero__actions">
                        <Link className="button button--primary" to="/catalog">Смотреть каталог</Link>
                        <Link className="button button--secondary" to="/order">Оставить заявку</Link>
                    </div>

                    <ul className="hero__meta">
                        <li className="hero__meta-item">
                            <span className="hero__meta-value">300+</span>
                            позиций на складе
                        </li>
                        <li className="hero__meta-item">
                            <span className="hero__meta-value">1–3 дня</span>
                            отправка заказа
                        </li>
                        <li className="hero__meta-item">
                            <span className="hero__meta-value">2004–2015</span>
                            годы выпуска YBR 125
                        </li>
                    </ul>
                </div>

                <figure className="hero__media">
                    <picture>
                        <source srcSet="images/bike.webp" type="image/webp" />
                        <img
                            className="hero__image"
                            src="images/bike.jpg"
                            alt="Yamaha YBR 125, вид сбоку"
                            width="900"
                            height="675"
                            fetchPriority="high"
                            decoding="async"
                        />
                    </picture>
                    <figcaption className="hero__caption">Yamaha YBR 125 · 2004–2015</figcaption>
                </figure>
            </section>

            <section className="section" id="advantages">
                <p className="section__kicker">Преимущества</p>
                <h2 className="section__title">Почему Bikes4all</h2>

                <FeatureList items={HOME_FEATURES} />
            </section>

            <section className="section" id="popular">
                <p className="section__kicker">Ассортимент</p>
                <h2 className="section__title">Популярные товары</h2>
                <p className="section__lead">
                    Позиции, которые чаще всего заказывают для YBR 125.
                    {' '}
                    <Link to="/catalog">Весь каталог</Link>
                </p>

                {isLoading && <LoadingState />}
                {!isLoading && error && <ErrorState message={error} onRetry={reload} />}
                {!isLoading && !error && (
                    <ProductList
                        products={popularProducts}
                        showOrderButton
                        onOrder={openOrderDialog}
                    />
                )}
            </section>

            {promoProduct && (
                <section className="promo" aria-labelledby="promo-title">
                    <picture className="promo__media">
                        <source type="image/webp" srcSet="images/fara-320.webp" />
                        <img
                            className="promo__image"
                            src="images/fara-320.jpg"
                            alt=""
                            width="320"
                            height="320"
                            loading="lazy"
                            decoding="async"
                        />
                    </picture>

                    <div className="promo__content">
                        <p className="promo__kicker">Скидка {promoProduct.discountPercent}%</p>
                        <h2 className="promo__title" id="promo-title">{promoProduct.title}</h2>
                        <p className="promo__text">
                            {promoProduct.description} Корпус, стекло и крепёж — всё в комплекте.
                        </p>
                        <p className="promo__note" aria-live="polite">
                            Скидка {promoProduct.discountPercent}%: {formatPrice(promoDiscount)}{' '}
                            Действует при оформлении заявки на сайте.
                        </p>
                    </div>

                    <div className="promo__buy">
                        <p className="promo__prices">
                            {promoProduct.discountPercent > 0 && (
                                <s className="promo__old">
                                    <span className="visually-hidden">Старая цена: </span>
                                    {formatPrice(promoProduct.price)}
                                </s>
                            )}
                            {' '}
                            <strong className="promo__new">{formatPrice(promoFinalPrice)}</strong>
                        </p>
                        <p className="promo__status">{getProductStatus(promoProduct)}</p>
                        <Link className="button button--primary" to="/product">Смотреть товар</Link>
                    </div>
                </section>
            )}

            <p
                className="success-message"
                id="success-message"
                role="status"
                tabIndex={-1}
                hidden={!isSuccessVisible}
                ref={successRef}
            >
                Форма успешно отправлена!
            </p>

            <OrderDialog
                dialogRef={dialogRef}
                product={selectedProduct}
                onClose={closeOrderDialog}
                onSuccess={() => setIsSuccessVisible(true)}
            />
        </>
    );
}
