import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/*
  Переход между страницами SPA не перезагружает документ, поэтому
  прокрутку в начало и переходы к якорям (#popular, #delivery, #main)
  нужно выполнять вручную.

  Переход на другой маршрут с якорем ведёт себя как обычная ссылка
  index.html#popular в исходном сайте — мгновенный прыжок к разделу.
  Клик по якорю на той же странице прокручивает плавно.
*/
export default function ScrollManager() {
    const { pathname, hash, key } = useLocation();
    const previousPathname = useRef(null);

    useEffect(() => {
        const isPathChanged = previousPathname.current !== pathname;
        previousPathname.current = pathname;

        if (hash) {
            const element = document.getElementById(decodeURIComponent(hash.slice(1)));

            if (element) {
                const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const headerOffset = (document.querySelector('.site-header')?.offsetHeight || 0) + 16;
                const targetTop = element.getBoundingClientRect().top + window.scrollY - headerOffset;

                window.scrollTo({
                    top: Math.max(0, targetTop),
                    behavior: isPathChanged || prefersReducedMotion ? 'instant' : 'smooth'
                });

                return;
            }
        }

        if (isPathChanged) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
    }, [pathname, hash, key]);

    return null;
}
