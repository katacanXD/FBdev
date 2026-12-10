import { useEffect, useRef, useState } from 'react';
import { siteInfo, yandexMapUrl } from '../config/site.js';

const MAP_LAT = 55.801519;
const MAP_LON = 37.592212;
const MAP_ZOOM = 17;
const MAP_NAME = 'Bikes4all';
const MAP_ADDRESS = siteInfo.address;

const STATIC_MAP_CENTER = `${MAP_LON},${MAP_LAT}`;
const STATIC_MAP_URL = 'https://static-maps.yandex.ru/1.x/'
    + `?ll=${encodeURIComponent(STATIC_MAP_CENTER)}`
    + `&z=${MAP_ZOOM}`
    + '&l=map'
    + `&pt=${encodeURIComponent(`${STATIC_MAP_CENTER},pm2rdm`)}`
    + '&size=650,420';

/*
  Загрузчик API Яндекс Карт. Промис кэшируется на уровне модуля,
  чтобы повторный переход на страницу контактов не подключал
  скрипт заново.
*/
let mapsLoaderPromise = null;

function getApiKey() {
    const envKey = import.meta.env.VITE_MAP_API_KEY || '';

    if (envKey.trim()) {
        return envKey.trim();
    }

    // Совместимость со старым способом: window.MAP_API_KEY.
    return typeof window !== 'undefined' && window.MAP_API_KEY
        ? window.MAP_API_KEY
        : '';
}

function loadYandexMaps(apiKey) {
    if (window.ymaps) {
        return new Promise((resolve) => window.ymaps.ready(resolve));
    }

    if (mapsLoaderPromise) {
        return mapsLoaderPromise;
    }

    mapsLoaderPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');

        script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`;
        script.async = true;
        script.onload = () => {
            if (!window.ymaps) {
                mapsLoaderPromise = null;
                reject(new Error('API Яндекс Карт недоступен'));
                return;
            }

            window.ymaps.ready(resolve);
        };
        script.onerror = () => {
            mapsLoaderPromise = null;
            reject(new Error('Не удалось загрузить API Яндекс Карт'));
        };

        document.head.append(script);
    });

    return mapsLoaderPromise;
}

function withTimeout(promise, timeout) {
    let timer;

    const timeoutPromise = new Promise((resolve, reject) => {
        timer = window.setTimeout(() => {
            reject(new Error('Карта не загрузилась за отведённое время'));
        }, timeout);
    });

    return Promise.race([promise, timeoutPromise]).finally(() => {
        window.clearTimeout(timer);
    });
}

/*
  Карта проезда с запасным вариантом:
  интерактивная карта → статическая карта → ссылка на Яндекс Карты.
  Ключ хранится в .env (VITE_MAP_API_KEY) и в репозиторий не попадает.
*/
export default function MapEmbed() {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const [mode, setMode] = useState(getApiKey() ? 'loading' : 'static');

    useEffect(() => {
        let cancelled = false;
        const container = containerRef.current;
        const apiKey = getApiKey();

        if (!container) {
            return undefined;
        }

        if (!apiKey) {
            console.info(
                'Яндекс Карты: ключ VITE_MAP_API_KEY не задан — показана статическая карта.'
            );
            setMode('static');
            return undefined;
        }

        setMode('loading');

        withTimeout(loadYandexMaps(apiKey), 12000)
            .then(() => {
                if (cancelled || !containerRef.current || !window.ymaps) {
                    return;
                }

                const map = new window.ymaps.Map(containerRef.current, {
                    center: [MAP_LAT, MAP_LON],
                    zoom: MAP_ZOOM,
                    controls: ['zoomControl', 'fullscreenControl']
                });

                const placemark = new window.ymaps.Placemark(
                    [MAP_LAT, MAP_LON],
                    {
                        hintContent: `${MAP_NAME} · ${MAP_ADDRESS}`,
                        balloonContentHeader: MAP_NAME,
                        balloonContentBody: `Адрес: ${MAP_ADDRESS}<br>Телефон: ${siteInfo.phone}<br>${siteInfo.hours}`
                    },
                    { preset: 'islands#redDotIcon' }
                );

                map.geoObjects.add(placemark);
                mapRef.current = map;
                setMode('interactive');
            })
            .catch(() => {
                if (!cancelled) {
                    setMode('static');
                }
            });

        return () => {
            cancelled = true;

            if (mapRef.current) {
                mapRef.current.destroy();
                mapRef.current = null;
            }
        };
    }, []);

    return (
        <div
            className="map-embed"
            id="map"
            role="region"
            aria-label={`Карта: ${siteInfo.address}`}
        >
            <div className="map-canvas" ref={containerRef} />

            {mode === 'loading' && (
                <p className="map-fallback">
                    Карта загружается.{' '}
                    <a href={yandexMapUrl} target="_blank" rel="noopener">
                        Открыть в Яндекс Картах
                    </a>
                </p>
            )}

            {mode === 'static' && (
                <a
                    className="map-link"
                    href={yandexMapUrl}
                    target="_blank"
                    rel="noopener"
                >
                    <img
                        className="map-image"
                        src={STATIC_MAP_URL}
                        alt={`Карта: ${siteInfo.address}`}
                        width="650"
                        height="420"
                        loading="lazy"
                        decoding="async"
                        onError={() => setMode('fallback')}
                    />
                </a>
            )}

            {mode === 'fallback' && (
                <p className="map-fallback">
                    Карта временно недоступна.{' '}
                    <a href={yandexMapUrl} target="_blank" rel="noopener">
                        Открыть в Яндекс Картах
                    </a>
                </p>
            )}
        </div>
    );
}
