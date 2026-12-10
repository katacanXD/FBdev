/*
  Хуки загрузки каталога.

  Состояния products / isLoading / error — те же имена, что используются
  в методических указаниях КР №5. AbortController отменяет запрос при
  размонтировании страницы, чтобы не обновлять состояние уже удалённого
  компонента.
*/

import { useCallback, useEffect, useState } from 'react';
import { getProductById, getProducts } from '../api/productsApi.js';

const LOAD_ERROR = 'Не удалось загрузить каталог. Проверьте соединение и попробуйте ещё раз.';
const PRODUCT_ERROR = 'Не удалось загрузить товар. Проверьте соединение и попробуйте ещё раз.';

function isAbortError(error) {
    return error?.name === 'AbortError';
}

export function useProducts() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let isActive = true;

        setIsLoading(true);
        setError('');

        getProducts({ signal: controller.signal })
            .then((items) => {
                if (!isActive) {
                    return;
                }

                setProducts(items);
                setIsLoading(false);
            })
            .catch((requestError) => {
                if (!isActive || isAbortError(requestError)) {
                    return;
                }

                setProducts([]);
                setError(requestError?.message || LOAD_ERROR);
                setIsLoading(false);
            });

        return () => {
            isActive = false;
            controller.abort();
        };
    }, [reloadKey]);

    const reload = useCallback(() => {
        setReloadKey((key) => key + 1);
    }, []);

    return { products, isLoading, error, reload };
}

export function useProduct(productId) {
    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let isActive = true;

        setIsLoading(true);
        setError('');

        getProductById(productId, { signal: controller.signal })
            .then((item) => {
                if (!isActive) {
                    return;
                }

                setProduct(item);
                setIsLoading(false);
            })
            .catch((requestError) => {
                if (!isActive || isAbortError(requestError)) {
                    return;
                }

                setProduct(null);
                setError(requestError?.message || PRODUCT_ERROR);
                setIsLoading(false);
            });

        return () => {
            isActive = false;
            controller.abort();
        };
    }, [productId, reloadKey]);

    const reload = useCallback(() => {
        setReloadKey((key) => key + 1);
    }, []);

    return { product, isLoading, error, reload };
}
