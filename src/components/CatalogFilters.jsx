import { useState } from 'react';

const CATEGORIES = [
    { value: 'optics', label: 'Оптика' },
    { value: 'electrics', label: 'Электрика' },
    { value: 'body', label: 'Кузов и пластик' },
    { value: 'engine', label: 'Двигатель' }
];

function parsePrice(value) {
    const parsed = Number.parseInt(value, 10);

    return Number.isFinite(parsed) ? parsed : null;
}

/*
  Фильтры каталога. Форма сохраняет исходную разметку:
  <details> с категориями и полями цены, кнопка «Применить».
  В React-версии фильтры действительно фильтруют список товаров.
*/
export default function CatalogFilters({ onApply }) {
    const [categories, setCategories] = useState([]);
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState('');

    const handleCategoryChange = (event) => {
        const { value, checked } = event.target;

        setCategories((currentCategories) => (
            checked
                ? [...currentCategories, value]
                : currentCategories.filter((category) => category !== value)
        ));
    };

    const handleAllCategoriesChange = (event) => {
        if (event.target.checked) {
            setCategories([]);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        onApply?.({
            categories,
            minPrice: parsePrice(minPrice),
            maxPrice: parsePrice(maxPrice),
            query: query.trim(),
            sort
        });
    };

    return (
        <aside className="catalog-filters" aria-label="Фильтры каталога">
            <details className="filters" open>
                <summary className="filters__summary">
                    <span>Фильтры</span>
                </summary>

                <form className="filters-form" action="#" method="get" onSubmit={handleSubmit}>
                    <fieldset className="filters-form__group">
                        <legend className="filters-form__legend">Поиск и сортировка</legend>

                        <div className="filters-form__cell">
                            <label className="filters-form__label" htmlFor="catalog-search">
                                Поиск по названию
                            </label>
                            <input
                                className="filters-form__input"
                                id="catalog-search"
                                name="q"
                                type="search"
                                placeholder="Например, фара"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                            />
                        </div>

                        <div className="filters-form__cell">
                            <label className="filters-form__label" htmlFor="catalog-sort">
                                Сортировка
                            </label>
                            <select
                                className="filters-form__input filters-form__select"
                                id="catalog-sort"
                                name="sort"
                                value={sort}
                                onChange={(event) => setSort(event.target.value)}
                            >
                                <option value="">По умолчанию</option>
                                <option value="price-asc">Сначала дешёвые</option>
                                <option value="price-desc">Сначала дорогие</option>
                                <option value="title">По названию</option>
                            </select>
                        </div>
                    </fieldset>

                    <fieldset className="filters-form__group">
                        <legend className="filters-form__legend">Категория</legend>

                        <label className="filters-form__label">
                            <input
                                className="filters-form__checkbox"
                                type="checkbox"
                                name="category"
                                value="all"
                                checked={categories.length === 0}
                                onChange={handleAllCategoriesChange}
                            />
                            Все товары
                        </label>

                        {CATEGORIES.map((category) => (
                            <label className="filters-form__label" key={category.value}>
                                <input
                                    className="filters-form__checkbox"
                                    type="checkbox"
                                    name="category"
                                    value={category.value}
                                    checked={categories.includes(category.value)}
                                    onChange={handleCategoryChange}
                                />
                                {category.label}
                            </label>
                        ))}
                    </fieldset>

                    <fieldset className="filters-form__group">
                        <legend className="filters-form__legend">Цена, руб.</legend>

                        <div className="filters-form__row">
                            <div className="filters-form__cell">
                                <label className="filters-form__label" htmlFor="price-from">От</label>
                                <input
                                    className="filters-form__input"
                                    id="price-from"
                                    name="price-from"
                                    type="number"
                                    min="0"
                                    inputMode="numeric"
                                    placeholder="0"
                                    value={minPrice}
                                    onChange={(event) => setMinPrice(event.target.value)}
                                />
                            </div>
                            <div className="filters-form__cell">
                                <label className="filters-form__label" htmlFor="price-to">До</label>
                                <input
                                    className="filters-form__input"
                                    id="price-to"
                                    name="price-to"
                                    type="number"
                                    min="0"
                                    inputMode="numeric"
                                    placeholder="5000"
                                    value={maxPrice}
                                    onChange={(event) => setMaxPrice(event.target.value)}
                                />
                            </div>
                        </div>
                    </fieldset>

                    <button className="button button--primary" type="submit">
                        Применить
                    </button>
                </form>
            </details>
        </aside>
    );
}
