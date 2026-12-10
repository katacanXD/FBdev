import ProductCard from './ProductCard.jsx';

/*
  Сетка карточек. Список товаров выводится через map()
  и key — как требуется в компонентном подходе.
*/
export default function ProductList({ products, showOrderButton = false, onOrder }) {
    return (
        <div className="products-grid">
            {products.map((product, index) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    showOrderButton={showOrderButton}
                    onOrder={onOrder}
                    index={index}
                />
            ))}
        </div>
    );
}
