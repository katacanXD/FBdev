import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import AccountPage from './pages/AccountPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import ContactsPage from './pages/ContactsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import ProductPage from './pages/ProductPage.jsx';

/*
  Маршруты приложения:
  /               главная
  /catalog        каталог товаров
  /product        карточка товара
  /order          оформление заявки
  /contacts       контакты, карта и обратная связь
  /history        история Yamaha YBR 125
  /account        личный кабинет
  *               страница 404
*/
export default function App() {
    return (
        <FavoritesProvider>
            <Routes>
                <Route element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="catalog" element={<CatalogPage />} />
                    <Route path="product" element={<ProductPage />} />
                    <Route path="order" element={<OrderPage />} />
                    <Route path="contacts" element={<ContactsPage />} />
                    <Route path="history" element={<HistoryPage />} />
                    <Route path="account" element={<AccountPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </FavoritesProvider>
    );
}
