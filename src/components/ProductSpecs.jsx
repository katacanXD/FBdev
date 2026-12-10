import SpecsTable from './SpecsTable.jsx';
import {
    calculateFinalPrice,
    formatPrice,
    getProductStatus
} from '../lib/format.js';

/*
  Характеристики товара со страницы product.html.
  Таблица использует caption и scope для доступности.
*/
export default function ProductSpecs({ product }) {
    const rows = [
        ['Категория', product.categoryLabel],
        ['Совместимость', product.compatibility || `Yamaha YBR 125, ${product.year} год`],
        ['Комплектация', product.contents || product.description],
        ['Артикул', product.sku],
        ['Цена', formatPrice(calculateFinalPrice(product.price, product.discountPercent))],
        ['Скидка', product.discountPercent > 0 ? `${product.discountPercent}%` : '—'],
        ['Наличие', getProductStatus(product)]
    ];

    return <SpecsTable rows={rows} />;
}
