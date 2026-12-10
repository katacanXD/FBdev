import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';

/*
  Запасной маршрут для несуществующих адресов.
  В исходном статическом сайте такой страницы не было, но SPA
  без неё показывал бы пустой экран при опечатке в URL.
*/
export default function NotFoundPage() {
    usePageMeta(
        'Страница не найдена — Bikes4all',
        'Запрошенная страница Bikes4all не найдена. Перейдите в каталог или на главную.'
    );

    return (
        <section className="section">
            <p className="section__kicker">Ошибка 404</p>
            <h1 className="section__title section__title--page">Страница не найдена</h1>
            <p className="section__lead">
                Возможно, ссылка устарела или в адресе опечатка. Каталог и форма
                заявки работают как обычно.
            </p>

            <div className="hero__actions">
                <Link className="button button--primary" to="/">На главную</Link>
                <Link className="button button--secondary" to="/catalog">Перейти в каталог</Link>
            </div>
        </section>
    );
}
