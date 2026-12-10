/*
  Bikes4all — карта проезда на странице контактов.
  Если ключ API недоступен или Яндекс Карты не загрузились,
  показывается статическая карта со ссылкой на Яндекс Карты.
*/

const MAP_LAT = 55.801519;
const MAP_LON = 37.592212;
const MAP_ZOOM = 17;
const MAP_ADDRESS = 'Москва, ул. Складочная, 1, стр. 18';
const MAP_NAME = 'Bikes4all';
const MAP_EXTERNAL_URL = 'https://yandex.ru/maps/?text=' + encodeURIComponent(MAP_ADDRESS);

/**
 * Точка входа: пробует загрузить интерактивную карту,
 * при любой ошибке переходит на статическую карту.
 */
async function initMap() {
    const container = document.getElementById('map');

    if (!container) {
        return;
    }

    const apiKey = await getApiKey();

    if (!apiKey) {
        showStaticMap(container);
        return;
    }

    try {
        await withTimeout(loadYandexMaps(apiKey), 12000);
        showInteractiveMap(container);
    } catch (error) {
        showStaticMap(container);
    }
}

/**
 * Ключ берётся из js/map-config.js, который не коммитится.
 * Если файла нет, карта работает в статическом режиме.
 */
async function getApiKey() {
    if (window.MAP_API_KEY) {
        return window.MAP_API_KEY;
    }

    try {
        const response = await fetch('js/map-config.js', { cache: 'no-store' });

        if (!response.ok) {
            return '';
        }

        const text = await response.text();
        const match = text.match(/MAP_API_KEY\s*=\s*['"]([^'"]+)['"]/);

        return match ? match[1] : '';
    } catch (error) {
        return '';
    }
}

/**
 * Подключает JS API Яндекс Карт 2.1.
 */
function loadYandexMaps(apiKey) {
    return new Promise(function (resolve, reject) {
        if (window.ymaps) {
            window.ymaps.ready(resolve);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://api-maps.yandex.ru/2.1/?apikey=' + encodeURIComponent(apiKey) + '&lang=ru_RU';
        script.onload = function () {
            window.ymaps.ready(resolve);
        };
        script.onerror = reject;
        document.head.append(script);
    });
}

function withTimeout(promise, timeout) {
    return Promise.race([
        promise,
        new Promise(function (resolve, reject) {
            setTimeout(function () {
                reject(new Error('Map timeout'));
            }, timeout);
        })
    ]);
}

/**
 * Интерактивная карта с меткой магазина.
 */
function showInteractiveMap(container) {
    container.innerHTML = '';

    const map = new window.ymaps.Map(container, {
        center: [MAP_LAT, MAP_LON],
        zoom: MAP_ZOOM,
        controls: ['zoomControl', 'fullscreenControl']
    });

    const placemark = new window.ymaps.Placemark(
        [MAP_LAT, MAP_LON],
        {
            hintContent: MAP_NAME + ' · ' + MAP_ADDRESS,
            balloonContentHeader: MAP_NAME,
            balloonContentBody: 'Адрес: ' + MAP_ADDRESS + '<br>Телефон: +7 (495) 145-20-90<br>Пн–Пт 10:00–20:00, Сб–Вс 11:00–18:00'
        },
        {
            preset: 'islands#redDotIcon'
        }
    );

    map.geoObjects.add(placemark);
}

/**
 * Запасной вариант: статическая карта Яндекса и ссылка на сервис.
 */
function showStaticMap(container) {
    const center = MAP_LON + ',' + MAP_LAT;
    const point = center + ',pm2rdm';
    const imageUrl = 'https://static-maps.yandex.ru/1.x/?ll=' + encodeURIComponent(center) +
        '&z=' + MAP_ZOOM + '&l=map&pt=' + encodeURIComponent(point) + '&size=650,420';

    const link = document.createElement('a');
    link.className = 'map-link';
    link.href = MAP_EXTERNAL_URL;
    link.target = '_blank';
    link.rel = 'noopener';

    const image = document.createElement('img');
    image.className = 'map-image';
    image.src = imageUrl;
    image.alt = 'Карта: ' + MAP_ADDRESS;
    image.width = 650;
    image.height = 420;
    image.loading = 'lazy';

    image.addEventListener('error', function () {
        const fallback = document.createElement('p');
        fallback.className = 'map-fallback';
        fallback.append('Карта временно недоступна. ');

        const fallbackLink = document.createElement('a');
        fallbackLink.href = MAP_EXTERNAL_URL;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener';
        fallbackLink.textContent = 'Открыть в Яндекс Картах';
        fallback.append(fallbackLink);

        container.innerHTML = '';
        container.append(fallback);
    });

    link.append(image);
    container.innerHTML = '';
    container.append(link);
}

document.addEventListener('DOMContentLoaded', initMap);
