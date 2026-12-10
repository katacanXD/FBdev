import { Outlet } from 'react-router-dom';
import ChatWidget from './ChatWidget.jsx';
import ScrollManager from './ScrollManager.jsx';
import ScrollTopButton from './ScrollTopButton.jsx';
import SiteFooter from './SiteFooter.jsx';
import SiteHeader from './SiteHeader.jsx';
import SkipLink from './SkipLink.jsx';

/*
  Общий каркас всех страниц: ссылка пропуска, шапка, main и подвал.
  Дочерние маршруты подставляются в main через <Outlet />.
*/
export default function Layout() {
    return (
        <>
            <ScrollManager />
            <SkipLink />
            <SiteHeader />
            <main id="main">
                <Outlet />
            </main>
            <SiteFooter />
            <ScrollTopButton />
            <ChatWidget />
        </>
    );
}
