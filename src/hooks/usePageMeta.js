/*
  Управление title и meta description для каждой страницы SPA.
  В исходном многостраничном сайте эти значения были в <head>
  каждой HTML-страницы — сохраняем их при переходах по маршрутам.
*/

import { useEffect } from 'react';

export function usePageMeta(title, description) {
    useEffect(() => {
        if (title) {
            document.title = title;
        }

        if (description) {
            let meta = document.querySelector('meta[name="description"]');

            if (!meta) {
                meta = document.createElement('meta');
                meta.setAttribute('name', 'description');
                document.head.append(meta);
            }

            meta.setAttribute('content', description);
        }
    }, [title, description]);
}
