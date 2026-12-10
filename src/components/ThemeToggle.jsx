import { useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme.js';

const MOON_ICON = (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
);

const SUN_ICON = (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
);

/*
  В светлой теме на кнопке луна (следующая тема — тёмная),
  в тёмной — солнце. Иконки меняются с лёгким вращением.
*/
export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const transitionTimer = useRef(null);

    useEffect(() => () => {
        window.clearTimeout(transitionTimer.current);
        document.documentElement.classList.remove('theme-switching');
    }, []);

    const handleToggle = () => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (!prefersReducedMotion) {
            document.documentElement.classList.add('theme-switching');
            window.clearTimeout(transitionTimer.current);
            transitionTimer.current = window.setTimeout(() => {
                document.documentElement.classList.remove('theme-switching');
            }, 360);
        }

        toggleTheme();
    };

    const label = theme === 'dark'
        ? 'Включить светлую тему'
        : 'Включить тёмную тему';

    return (
        <button
            className="theme-toggle"
            type="button"
            aria-label="Тёмная тема"
            aria-pressed={theme === 'dark'}
            title={label}
            onClick={handleToggle}
        >
            <span className="theme-toggle__icon theme-toggle__icon--moon">
                {MOON_ICON}
            </span>
            <span className="theme-toggle__icon theme-toggle__icon--sun">
                {SUN_ICON}
            </span>
        </button>
    );
}
