/*
  Расчёты и форматирование для каталога и спецпредложения.
  Функции перенесены из js/main.js без изменения поведения:
  сначала считаем числа, строку форматируем в самом конце.
*/

const priceFormatter = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
});

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
});

/**
 * Форматирует число в цену: 3200 → «3 200 руб.».
 */
export function formatPrice(price) {
    return `${priceFormatter.format(price)} руб.`;
}

/**
 * Размер скидки в рублях.
 */
export function calculateDiscount(price, discountPercent) {
    return price * discountPercent / 100;
}

/**
 * Итоговая цена после скидки.
 */
export function calculateFinalPrice(price, discountPercent) {
    return price - calculateDiscount(price, discountPercent);
}

/**
 * Статус наличия товара.
 */
export function getProductStatus(product) {
    return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}

/**
 * Краткое описание товара для консоли и спецпредложения.
 */
export function createProductSummary(product) {
    const finalPrice = calculateFinalPrice(product.price, product.discountPercent);

    return `${product.title}: ${formatPrice(finalPrice)}. Статус: ${getProductStatus(product)}.`;
}

/**
 * Русские формы множественного числа: 1 отзыв, 2 отзыва, 5 отзывов.
 */
export function pluralize(count, one, few, many) {
    const mod100 = count % 100;
    const mod10 = count % 10;

    if (mod100 >= 11 && mod100 <= 14) {
        return many;
    }

    if (mod10 === 1) {
        return one;
    }

    if (mod10 >= 2 && mod10 <= 4) {
        return few;
    }

    return many;
}

/**
 * «126 отзывов», «94 отзыва», «41 отзыв».
 */
export function formatReviews(count) {
    return `${count} ${pluralize(count, 'отзыв', 'отзыва', 'отзывов')}`;
}

/**
 * Рейтинг для скринридера: 4.8 → «4,8».
 */
export function formatRating(rating) {
    return String(rating).replace('.', ',');
}

/**
 * Бейдж скидки: 10 → «−10%» (типографский минус, как в макете).
 */
export function formatDiscountBadge(discountPercent) {
    return `−${discountPercent}%`;
}

/**
 * Набор бейджей карточки: скидка, «Хит», «Новинка».
 * Порядок важен: скидка всегда первая, затем «Хит» и «Новинка».
 */
export function getProductBadges(product) {
    const badges = [];

    if (product.discountPercent > 0) {
        badges.push({
            label: formatDiscountBadge(product.discountPercent),
            modifier: ''
        });
    }

    if (product.isHit) {
        badges.push({ label: 'Хит', modifier: ' product-card__badge--hit' });
    }

    if (product.isNew) {
        badges.push({ label: 'Новинка', modifier: ' product-card__badge--new' });
    }

    return badges;
}

/**
 * «21 декабря 2026 г.» — для личного кабинета.
 */
export function formatDate(value) {
    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return dateFormatter.format(date);
}

/**
 * Дата и время заявки.
 */
export function formatDateTime(value) {
    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return dateTimeFormatter.format(date);
}

/**
 * Человеческие названия тем заявки.
 */
export function getTopicLabel(topic) {
    const labels = {
        product: 'Заказ товара',
        consultation: 'Консультация',
        delivery: 'Доставка'
    };

    return labels[topic] || 'Без темы';
}
