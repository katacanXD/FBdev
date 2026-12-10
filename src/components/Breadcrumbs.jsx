import { Link } from 'react-router-dom';

/*
  items: [{ label: 'Главная', to: '/' }, { label: 'Каталог' }]
  Последний элемент без to выводится как текущая страница.
*/
export default function Breadcrumbs({ items }) {
    return (
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
            {items.map((item) => (
                item.to ? (
                    <Link className="breadcrumbs__link" key={item.label} to={item.to}>
                        {item.label}
                    </Link>
                ) : (
                    <span className="breadcrumbs__current" key={item.label}>
                        {item.label}
                    </span>
                )
            ))}
        </nav>
    );
}
