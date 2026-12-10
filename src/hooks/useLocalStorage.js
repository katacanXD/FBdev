/*
  Универсальный хук для состояния, которое переживает перезагрузку.
  Используется профилем личного кабинета и списком заявок.
*/

import { useCallback, useEffect, useState } from 'react';

function readStoredValue(key, initialValue) {
    try {
        const raw = window.localStorage.getItem(key);

        if (raw === null) {
            return typeof initialValue === 'function' ? initialValue() : initialValue;
        }

        return JSON.parse(raw);
    } catch (error) {
        console.warn(`Не удалось прочитать ${key} из localStorage:`, error);
        return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
}

export function useLocalStorage(key, initialValue) {
    const [value, setValue] = useState(() => readStoredValue(key, initialValue));

    const setStoredValue = useCallback((nextValue) => {
        setValue((currentValue) => {
            const resolved = typeof nextValue === 'function'
                ? nextValue(currentValue)
                : nextValue;

            try {
                if (resolved === null) {
                    window.localStorage.removeItem(key);
                } else {
                    window.localStorage.setItem(key, JSON.stringify(resolved));
                }
            } catch (error) {
                console.warn(`Не удалось сохранить ${key} в localStorage:`, error);
            }

            return resolved;
        });
    }, [key]);

    /*
      Синхронизация между вкладками: если заявка отправлена в другой
      вкладке, список в личном кабинете обновится.
    */
    useEffect(() => {
        function handleStorage(event) {
            if (event.key !== key) {
                return;
            }

            try {
                setValue(event.newValue === null ? initialValue : JSON.parse(event.newValue));
            } catch (error) {
                console.warn(`Не удалось синхронизировать ${key}:`, error);
            }
        }

        window.addEventListener('storage', handleStorage);

        return () => window.removeEventListener('storage', handleStorage);
    }, [key, initialValue]);

    return [value, setStoredValue];
}
