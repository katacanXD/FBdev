/*
  Универсальная таблица характеристик.
  rows: [[«Параметр», «Значение»], ...]
  На телефоне CSS превращает таблицу в карточки.
*/
export default function SpecsTable({ caption = 'Параметры и значения', rows }) {
    return (
        <div className="table-wrapper">
            <table className="product-table">
                <caption>{caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">Параметр</th>
                        <th scope="col">Значение</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([term, value]) => (
                        <tr key={term}>
                            <th scope="row">{term}</th>
                            <td>{value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
