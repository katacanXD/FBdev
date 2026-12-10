import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AccountLoginForm from '../components/AccountLoginForm.jsx';
import AccountProfileForm from '../components/AccountProfileForm.jsx';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import PersonIcon from '../components/PersonIcon.jsx';
import ProductList from '../components/ProductList.jsx';
import { ErrorState, LoadingState } from '../components/StateMessage.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useProducts } from '../hooks/useProducts.js';
import { formatDate, formatDateTime, getTopicLabel } from '../lib/format.js';
import { ORDERS_STORAGE_KEY } from '../lib/orders.js';

const ACCOUNT_STORAGE_KEY = 'bikes4all.account';
const EMPTY_ORDERS = [];

function FavoritesSection({
    favoritesCount,
    products,
    isLoading,
    error,
    onRetry,
    showEmpty
}) {
    if (!showEmpty && favoritesCount === 0) {
        return null;
    }

    return (
        <section className="account-card account-favorites" aria-labelledby="account-favorites-title">
            <div className="account-card__head">
                <h2 className="account-card__title" id="account-favorites-title">
                    Избранное{' '}
                    {favoritesCount > 0 && (
                        <span className="account-card__count">{favoritesCount}</span>
                    )}
                </h2>
                <Link className="button button--secondary" to="/catalog">
                    В каталог
                </Link>
            </div>

            <p className="account-card__note">
                Сердечки на карточках сохраняются в этом браузере и не пропадают
                после перезагрузки.
            </p>

            {favoritesCount === 0 && (
                <div className="account-empty">
                    <p>
                        Пока пусто. Нажмите на сердечко в карточке товара —
                        он появится здесь.
                    </p>
                    <Link className="button button--secondary" to="/catalog">
                        Выбрать товары
                    </Link>
                </div>
            )}

            {favoritesCount > 0 && isLoading && (
                <LoadingState text="Загружаем избранное…" />
            )}

            {favoritesCount > 0 && !isLoading && error && (
                <ErrorState message={error} onRetry={onRetry} />
            )}

            {favoritesCount > 0 && !isLoading && !error && (
                products.length > 0 ? (
                    <ProductList products={products} />
                ) : (
                    <p className="account-card__note">
                        Товары из избранного больше недоступны.
                    </p>
                )
            )}
        </section>
    );
}

export default function AccountPage() {
    usePageMeta(
        'Личный кабинет — Bikes4all',
        'Личный кабинет Bikes4all: профиль, избранное и история заявок на запчасти для Yamaha YBR 125.'
    );

    const [account, setAccount] = useLocalStorage(ACCOUNT_STORAGE_KEY, null);
    const [orders] = useLocalStorage(ORDERS_STORAGE_KEY, EMPTY_ORDERS);
    const { favorites, count: favoritesCount } = useFavorites();
    const {
        products,
        isLoading: productsLoading,
        error: productsError,
        reload: reloadProducts
    } = useProducts();
    const [isEditing, setIsEditing] = useState(false);
    const [shouldFocusProfile, setShouldFocusProfile] = useState(false);
    const [shouldFocusLogin, setShouldFocusLogin] = useState(false);
    const profileTitleRef = useRef(null);
    const loginTitleRef = useRef(null);

    useEffect(() => {
        if (account && shouldFocusProfile) {
            profileTitleRef.current?.focus();
            setShouldFocusProfile(false);
        }
    }, [account, shouldFocusProfile]);

    useEffect(() => {
        if (!account && shouldFocusLogin) {
            loginTitleRef.current?.focus();
            setShouldFocusLogin(false);
        }
    }, [account, shouldFocusLogin]);

    const handleLogin = (profile) => {
        setAccount({
            ...profile,
            createdAt: new Date().toISOString()
        });
        setShouldFocusProfile(true);
    };

    const handleSaveProfile = (nextAccount) => {
        setAccount(nextAccount);
        setIsEditing(false);
    };

    const handleLogout = () => {
        setAccount(null);
        setIsEditing(false);
        setShouldFocusLogin(true);
    };

    const ordersCount = Array.isArray(orders) ? orders.length : 0;
    const lastOrder = ordersCount > 0 ? orders[0] : null;
    const favoriteProducts = products.filter((product) => favorites.includes(product.id));

    return (
        <>
            <Breadcrumbs items={[
                { label: 'Главная', to: '/' },
                { label: 'Личный кабинет' }
            ]} />

            {!account && (
                <section className="section">
                    <p className="section__kicker">Кабинет</p>
                    <h1 className="section__title section__title--page">Личный кабинет</h1>
                    <p className="section__lead">
                        Войдите в демо-кабинет, чтобы увидеть свои данные, избранное
                        и заявки. Пароль не нужен: информация хранится только в этом браузере.
                    </p>

                    <div className="account-login">
                        <div className="account-card">
                            <span className="account-avatar account-avatar--login" aria-hidden="true">
                                <PersonIcon />
                            </span>
                            <h2
                                className="account-card__title"
                                tabIndex={-1}
                                ref={loginTitleRef}
                            >
                                Вход в кабинет
                            </h2>
                            <p className="account-card__note">
                                Представьтесь, чтобы мы знали, кому отвечать по заявкам.
                            </p>
                            <AccountLoginForm onLogin={handleLogin} />
                        </div>

                        <aside className="account-card account-login__aside" aria-labelledby="account-benefits-title">
                            <h2 className="account-card__title" id="account-benefits-title">
                                Что внутри
                            </h2>
                            <ul className="account-benefits">
                                <li>Профиль с контактами для связи.</li>
                                <li>Избранные товары с сердечками.</li>
                                <li>Заявки, отправленные с этого устройства.</li>
                                <li>Данные о товаре и теме обращения.</li>
                            </ul>
                            <p className="account-card__note">
                                Заявки сохраняются автоматически при отправке формы
                                на странице «Заявка» или в карточке товара.
                            </p>
                        </aside>
                    </div>

                    <FavoritesSection
                        favoritesCount={favoritesCount}
                        products={favoriteProducts}
                        isLoading={productsLoading}
                        error={productsError}
                        onRetry={reloadProducts}
                        showEmpty={false}
                    />
                </section>
            )}

            {account && (
                <section className="section">
                    <p className="section__kicker">Кабинет</p>
                    <h1 className="section__title section__title--page">Личный кабинет</h1>
                    <p className="section__lead">
                        Здравствуйте, {account.name}. Здесь собраны ваши данные,
                        избранное и заявки, отправленные с этого устройства.
                    </p>

                    <div className="account-layout">
                        <aside className="account-card account-profile" aria-labelledby="account-profile-title">
                            <div className="account-profile__head">
                                <span className="account-avatar" aria-hidden="true">
                                    <PersonIcon />
                                </span>
                                <div>
                                    <h2
                                        className="account-card__title"
                                        id="account-profile-title"
                                        tabIndex={-1}
                                        ref={profileTitleRef}
                                    >
                                        {account.name}
                                    </h2>
                                    <p className="account-profile__meta">{account.email}</p>
                                    <p className="account-profile__status">
                                        <span className="account-profile__status-dot" aria-hidden="true" />
                                        Клиент Bikes4all
                                    </p>
                                </div>
                            </div>

                            <dl className="account-profile__list">
                                <div>
                                    <dt>Телефон</dt>
                                    <dd>{account.phone}</dd>
                                </div>
                                <div>
                                    <dt>E-mail</dt>
                                    <dd>{account.email}</dd>
                                </div>
                                <div>
                                    <dt>В кабинете с</dt>
                                    <dd>{formatDate(account.createdAt)}</dd>
                                </div>
                            </dl>

                            {isEditing ? (
                                <AccountProfileForm
                                    account={account}
                                    onSave={handleSaveProfile}
                                    onCancel={() => setIsEditing(false)}
                                />
                            ) : (
                                <div className="account-profile__actions">
                                    <button
                                        className="button button--secondary"
                                        type="button"
                                        onClick={() => setIsEditing(true)}
                                    >
                                        Изменить данные
                                    </button>
                                    <button
                                        className="button button--secondary"
                                        type="button"
                                        onClick={handleLogout}
                                    >
                                        Выйти
                                    </button>
                                </div>
                            )}
                        </aside>

                        <div className="account-main">
                            <div className="account-stats">
                                <div className="account-stat">
                                    <span className="account-stat__value">{ordersCount}</span>
                                    <span className="account-stat__label">сохранённых заявок</span>
                                </div>
                                <div className="account-stat">
                                    <span className="account-stat__value account-stat__value--date">
                                        {lastOrder ? formatDate(lastOrder.createdAt) : '—'}
                                    </span>
                                    <span className="account-stat__label">последняя заявка</span>
                                </div>
                                <div className="account-stat">
                                    <span className="account-stat__value">{favoritesCount}</span>
                                    <span className="account-stat__label">в избранном</span>
                                </div>
                            </div>

                            <section className="account-card" aria-labelledby="account-orders-title">
                                <div className="account-card__head">
                                    <h2 className="account-card__title" id="account-orders-title">
                                        Мои заявки
                                    </h2>
                                    <Link className="button button--primary" to="/order">
                                        Новая заявка
                                    </Link>
                                </div>

                                <p className="account-card__note">
                                    Заявки сохраняются в этом браузере и появляются здесь
                                    после отправки формы.
                                </p>

                                {ordersCount === 0 && (
                                    <div className="account-empty">
                                        <p>
                                            Заявок пока нет. Выберите деталь в каталоге
                                            или оставьте заявку на подбор.
                                        </p>
                                        <Link className="button button--secondary" to="/catalog">
                                            Перейти в каталог
                                        </Link>
                                    </div>
                                )}

                                {ordersCount > 0 && (
                                    <ul className="account-orders">
                                        {orders.map((order) => (
                                            <li className="account-order" key={order.id}>
                                                <div className="account-order__head">
                                                    <p className="account-order__title">
                                                        {order.productTitle || getTopicLabel(order.topic)}
                                                    </p>
                                                    <span className="account-order__status">Новая</span>
                                                </div>

                                                <dl className="account-order__meta">
                                                    <div>
                                                        <dt>Отправлена</dt>
                                                        <dd>{formatDateTime(order.createdAt)}</dd>
                                                    </div>
                                                    <div>
                                                        <dt>Тема</dt>
                                                        <dd>{getTopicLabel(order.topic)}</dd>
                                                    </div>
                                                    {order.productTitle && (
                                                        <div>
                                                            <dt>Товар</dt>
                                                            <dd>{order.productTitle}</dd>
                                                        </div>
                                                    )}
                                                    {order.comment && (
                                                        <div>
                                                            <dt>Комментарий</dt>
                                                            <dd>{order.comment}</dd>
                                                        </div>
                                                    )}
                                                    {order.serverId && (
                                                        <div>
                                                            <dt>Номер на сервере</dt>
                                                            <dd>{order.serverId}</dd>
                                                        </div>
                                                    )}
                                                </dl>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <FavoritesSection
                                favoritesCount={favoritesCount}
                                products={favoriteProducts}
                                isLoading={productsLoading}
                                error={productsError}
                                onRetry={reloadProducts}
                                showEmpty
                            />
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
