import { useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'bikes4all.theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function readStoredTheme() {
    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);

        return stored === 'light' || stored === 'dark' ? stored : null;
    } catch (error) {
        return null;
    }
}

function getSystemTheme() {
    return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

function getInitialTheme() {
    const stored = readStoredTheme();

    if (stored) {
        return stored;
    }

    const current = document.documentElement.dataset.theme;

    if (current === 'light' || current === 'dark') {
        return current;
    }

    return getSystemTheme();
}

/*
  Тема хранится в localStorage и применяется атрибутом data-theme на <html>.
  Начальное значение выставляет маленький inline-скрипт в index.html,
  чтобы не было вспышки светлой темы до загрузки React.
*/
export function useTheme() {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;

        const themeColor = document.querySelector('meta[name="theme-color"]');

        if (themeColor) {
            themeColor.setAttribute('content', theme === 'dark' ? '#12110e' : '#f3f0e9');
        }
    }, [theme]);

    // Если пользователь ещё не выбирал тему явно, следуем системной.
    useEffect(() => {
        const media = window.matchMedia(DARK_QUERY);
        const handleChange = (event) => {
            if (!readStoredTheme()) {
                setTheme(event.matches ? 'dark' : 'light');
            }
        };

        media.addEventListener('change', handleChange);

        return () => media.removeEventListener('change', handleChange);
    }, []);

    // Синхронизация темы между вкладками.
    useEffect(() => {
        const handleStorage = (event) => {
            if (event.key !== THEME_STORAGE_KEY) {
                return;
            }

            if (event.newValue === 'light' || event.newValue === 'dark') {
                setTheme(event.newValue);
            }
        };

        window.addEventListener('storage', handleStorage);

        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const toggleTheme = () => {
        setTheme((currentTheme) => {
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
            } catch (error) {
                // В приватном режиме тема просто не сохранится.
            }

            return nextTheme;
        });
    };

    return { theme, toggleTheme };
}
