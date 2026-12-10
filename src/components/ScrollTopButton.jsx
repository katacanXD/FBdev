import { useEffect, useState } from 'react';

const RING_RADIUS = 23;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/*
  Кнопка «Наверх»: круглая, с индикатором прогресса прокрутки по кольцу.
  Появляется после 400px, при наведении стрелка чуть поднимается.
*/
export default function ScrollTopButton() {
    const [isVisible, setIsVisible] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        let frame = null;

        const update = () => {
            frame = null;

            const scrollTop = window.scrollY;
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;

            setIsVisible(scrollTop > 400);
            setProgress(scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0);
        };

        const handleScroll = () => {
            if (frame === null) {
                frame = window.requestAnimationFrame(update);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll);
        update();

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);

            if (frame !== null) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, []);

    const handleClick = (event) => {
        event.preventDefault();

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    };

    return (
        <a
            className={`scroll-top${isVisible ? ' scroll-top--visible' : ''}`}
            href="#"
            aria-label="Наверх страницы"
            onClick={handleClick}
        >
            <svg className="scroll-top__ring" viewBox="0 0 52 52" aria-hidden="true">
                <circle
                    className="scroll-top__ring-track"
                    cx="26"
                    cy="26"
                    r={RING_RADIUS}
                />
                <circle
                    className="scroll-top__ring-value"
                    cx="26"
                    cy="26"
                    r={RING_RADIUS}
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
                />
            </svg>

            <span className="scroll-top__arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                    <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
            </span>
        </a>
    );
}
