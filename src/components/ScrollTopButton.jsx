import { useEffect, useState } from 'react';

/*
  Кнопка «Наверх» появляется после прокрутки, чтобы не закрывать
  содержимое первого экрана на телефоне.
*/
export default function ScrollTopButton() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const updateVisibility = () => {
            setIsVisible(window.scrollY > 400);
        };

        window.addEventListener('scroll', updateVisibility, { passive: true });
        updateVisibility();

        return () => window.removeEventListener('scroll', updateVisibility);
    }, []);

    const handleClick = (event) => {
        event.preventDefault();

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });

        document.querySelector('.skip-link')?.focus({ preventScroll: true });
    };

    return (
        <a
            className={`scroll-top${isVisible ? ' scroll-top--visible' : ''}`}
            href="#"
            aria-label="Наверх страницы"
            onClick={handleClick}
        >
            ↑
        </a>
    );
}
