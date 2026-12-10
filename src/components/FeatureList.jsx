/*
  Список преимуществ: используется на главной и на странице контактов.
  items: [{ title, text }]
*/
export default function FeatureList({ items }) {
    return (
        <ul className="features">
            {items.map((item) => (
                <li className="feature" key={item.title}>
                    <h3 className="feature__title">{item.title}</h3>
                    <p className="feature__text">{item.text}</p>
                </li>
            ))}
        </ul>
    );
}
