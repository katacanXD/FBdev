import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import CatalogFilters from '../components/CatalogFilters.jsx';
import ProductList from '../components/ProductList.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateMessage.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useProducts } from '../hooks/useProducts.js';
import { calculateFinalPrice } from '../lib/format.js';

const EMPTY_FILTERS = {
    categories: [],
    minPrice: null,
    maxPrice: null,
    query: '',
    sort: ''
};

function getFinalPrice(product) {
    return calculateFinalPrice(product.price, product.discountPercent);
}

export default function CatalogPage() {
    usePageMeta(
        'Каталог товаров — Bikes4all',
        'Запчасти для Yamaha YBR 125: оптика, пластик, зеркала и детали двигателя. Цены, наличие и доставка по России.'
    );

    const { products, isLoading, error, reload } = useProducts();
    const [filters, setFilters] = useState(EMPTY_FILTERS);

    const normalizedQuery = filters.query.trim().toLowerCase();
    const filteredProducts = products.filter((product) => {
        const price = getFinalPrice(product);

        if (normalizedQuery && !product.title.toLowerCase().includes(normalizedQuery)) {
            return false;
        }

        if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
            return false;
        }

        if (filters.minPrice !== null && price < filters.minPrice) {
            return false;
        }

        if (filters.maxPrice !== null && price > filters.maxPrice) {
            return false;
        }

        return true;
    });

    // sort() применяем к копии, чтобы не менять исходный массив товаров.
    const sortedProducts = [...filteredProducts];
    switch (filters.sort) {
        case 'price-asc':
            sortedProducts.sort((first, second) => getFinalPrice(first) - getFinalPrice(second));
            break;
        case 'price-desc':
            sortedProducts.sort((first, second) => getFinalPrice(second) - getFinalPrice(first));
            break;
        case 'title':
            sortedProducts.sort((first, second) => first.title.localeCompare(second.title, 'ru'));
            break;
        default:
            break;
    }

    return (
        <>
            <Breadcrumbs items={[
                { label: 'Главная', to: '/' },
                { label: 'Каталог' }
            ]} />

            <section className="section">
                <p className="section__kicker">Ассортимент</p>
                <h1 className="section__title section__title--page">Каталог товаров</h1>
                <p className="section__lead">
                    Запчасти для Yamaha YBR 125: оптика, пластик, зеркала и детали
                    двигателя. Фильтр помогает быстро найти нужную позицию
                    по категории и цене.
                </p>
            </section>

            <section className="catalog-layout">
                <CatalogFilters onApply={setFilters} />

                <section className="catalog-products">
                    <h2 className="catalog-products__title" id="catalog-products-title">
                        Список товаров
                    </h2>

                    {isLoading && (
                        <p className="section__lead">Загружаем товары…</p>
                    )}

                    {!isLoading && error && (
                        <p className="section__lead">Не удалось загрузить список товаров.</p>
                    )}

                    {!isLoading && !error && (
                        <p className="section__lead">
                            Показано {sortedProducts.length} из 300+ позиций на складе.
                        </p>
                    )}

                    {isLoading && <LoadingState />}

                    {!isLoading && error && (
                        <ErrorState message={error} onRetry={reload} />
                    )}

                    {!isLoading && !error && sortedProducts.length === 0 && (
                        <EmptyState
                            title="Ничего не найдено"
                            text="Попробуйте изменить запрос, выбрать другую категорию или диапазон цены."
                        />
                    )}

                    {!isLoading && !error && sortedProducts.length > 0 && (
                        <ProductList products={sortedProducts} />
                    )}
                </section>
            </section>
        </>
    );
}
