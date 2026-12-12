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
  в тёмной — солнце.

  В браузерах с View Transitions новая тема раскрывается круглой
  волной от центра иконки. В остальных — мягко перекрашивается,
  как раньше. При prefers-reduced-motion анимации отключаются.
*/
export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const transitionTimer = useRef(null);
    const waveInProgress = useRef(false);
    const buttonRef = useRef(null);

    useEffect(() => () => {
        window.clearTimeout(transitionTimer.current);
        document.documentElement.classList.remove('theme-switching', 'theme-wave');
    }, []);

    const finishWave = () => {
        window.clearTimeout(transitionTimer.current);
        waveInProgress.current = false;
        document.documentElement.classList.remove('theme-wave');
    };

    const handleToggle = () => {
        if (waveInProgress.current) {
            return;
        }

        const root = document.documentElement;
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const supportsViewTransition = typeof document.startViewTransition === 'function';

        if (!prefersReducedMotion && supportsViewTransition) {
            const nextTheme = theme === 'dark' ? 'light' : 'dark';
            const rect = buttonRef.current?.getBoundingClientRect();
            const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
            const centerY = rect ? rect.top + rect.height / 2 : 40;
            const radius = Math.ceil(Math.hypot(
                Math.max(centerX, window.innerWidth - centerX),
                Math.max(centerY, window.innerHeight - centerY)
            ));

            root.style.setProperty('--theme-wave-x', `${centerX}px`);
            root.style.setProperty('--theme-wave-y', `${centerY}px`);
            root.style.setProperty('--theme-wave-radius', `${radius}px`);
            root.classList.remove('theme-switching');
            root.classList.add('theme-wave');
            waveInProgress.current = true;

            try {
                const transition = document.startViewTransition(() => {
                    /*
                      Меняем атрибут синхронно, чтобы новый снимок страницы
                      уже был в новой теме; состояние React обновится следом.
                    */
                    root.dataset.theme = nextTheme;
                    toggleTheme();
                });

                // Страховка: если transition не завершится, вернём классы.
                transitionTimer.current = window.setTimeout(finishWave, 1500);
                transition.finished.then(finishWave, finishWave);
            } catch (error) {
                finishWave();
                toggleTheme();
            }

            return;
        }

        if (!prefersReducedMotion) {
            root.classList.add('theme-switching');
            window.clearTimeout(transitionTimer.current);
            transitionTimer.current = window.setTimeout(() => {
                root.classList.remove('theme-switching');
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
            ref={buttonRef}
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
