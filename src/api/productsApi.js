/*
  API-слой каталога.

  Сейчас данные — mock-файл public/products.json. Когда появится backend
  (папка server/), достаточно будет заменить MOCK_PRODUCTS_URL на путь
  к API: getProducts() уже умеет читать оба формата ответа — массив
  товаров и объект { items, total }, который возвращает GET /api/products.
*/

const MOCK_PRODUCTS_URL = `${import.meta.env.BASE_URL}products.json`;

/**
 * Загружает JSON и проверяет статус ответа.
 * @param {string} url
 * @param {AbortSignal} [signal]
 */
async function fetchJson(url, signal) {
    const response = await fetch(url, {
        signal,
        headers: { Accept: 'application/json' }
    });

    if (!response.ok) {
        throw new Error(`Не удалось загрузить каталог (HTTP ${response.status}).`);
    }

    return response.json();
}

/**
 * Возвращает массив товаров.
 * Поддерживает mock-массив и ответ backend-а вида { items: [] }.
 */
export async function getProducts({ signal } = {}) {
    const data = await fetchJson(MOCK_PRODUCTS_URL, signal);

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.items)) {
        return data.items;
    }

    throw new Error('Каталог вернул данные в неизвестном формате.');
}

/**
 * Возвращает один товар по id или выбрасывает понятную ошибку.
 * Позже метод можно заменить на запрос /api/products/{id}.
 */
export async function getProductById(productId, { signal } = {}) {
    const products = await getProducts({ signal });
    const product = products.find((item) => item.id === productId);

    if (!product) {
        throw new Error('Товар не найден.');
    }

    return product;
}
