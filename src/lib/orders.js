/*
  Заявки: сохранение в localStorage и отправка на Go-бэкенд.

  Заявка всегда сохраняется в браузере — это позволяет показать её
  в личном кабинете даже на статической версии сайта. Если рядом
  запущен server/, она дополнительно уходит в POST /api/orders.
*/

export const ORDERS_STORAGE_KEY = 'bikes4all.orders';
const ORDERS_LIMIT = 50;

function createOrderId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    return `order-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
}

export function readOrders() {
    try {
        const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];

        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.warn('Не удалось прочитать сохранённые заявки:', error);
        return [];
    }
}

/**
 * Сохраняет заявку и возвращает запись с локальным id и датой.
 */
export function saveOrder(order) {
    const record = {
        ...order,
        id: order.id || createOrderId(),
        createdAt: order.createdAt || new Date().toISOString(),
        status: 'new'
    };

    try {
        const nextOrders = [record, ...readOrders()].slice(0, ORDERS_LIMIT);

        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
    } catch (error) {
        console.warn('Не удалось сохранить заявку в браузере:', error);
    }

    return record;
}

/**
 * Дописывает номер заявки, который вернул Go-сервер.
 */
export function attachServerId(localId, serverId) {
    if (!serverId) {
        return;
    }

    try {
        const nextOrders = readOrders().map((order) => (
            order.id === localId ? { ...order, serverId } : order
        ));

        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
    } catch (error) {
        console.warn('Не удалось обновить номер заявки:', error);
    }
}

/**
 * Отправляет заявку на Go-сервер из папки server/.
 * Без сервера сайт остаётся работоспособным: сообщение об успехе
 * показывается, причина пишется в консоль — как в КР №4.
 */
export async function sendOrderToServer(order) {
    const payload = {
        name: order.name,
        email: order.email,
        phone: order.phone,
        date: order.date,
        topic: order.topic,
        comment: order.comment,
        product: order.product || '',
        agreement: Boolean(order.agreement)
    };

    try {
        const response = await fetch('api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const problem = await response.json().catch(() => ({}));

            console.warn('Не удалось отправить заявку:', response.status, problem);
            return null;
        }

        const saved = await response.json();

        console.info('Заявка отправлена, номер:', saved.id);
        return saved;
    } catch (error) {
        console.info('Сервер заявок недоступен:', error.message);
        return null;
    }
}

/**
 * Полный сценарий: локальная запись сразу, затем отправка на сервер.
 * Возвращает сохранённую запись для личного кабинета.
 */
export function submitOrder(order) {
    const savedOrder = saveOrder(order);

    sendOrderToServer(savedOrder)
        .then((response) => {
            if (response?.id) {
                attachServerId(savedOrder.id, response.id);
            }
        })
        .catch((error) => {
            console.info('Сервер заявок недоступен:', error.message);
        });

    return savedOrder;
}
