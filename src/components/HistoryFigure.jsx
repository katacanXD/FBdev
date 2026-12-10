import { useState } from 'react';
import { historyFallbackImage } from '../data/history.js';

/*
  Иллюстрация для страницы истории. Если файла ещё нет
  в public/images/history/, показывается запасное фото bike.jpg.
*/
export default function HistoryFigure({ image, className = '', priority = false }) {
    const [src, setSrc] = useState(image.src);

    return (
        <figure className={`history-figure${className ? ` ${className}` : ''}`}>
            <div className="history-figure__frame">
                <img
                    src={src}
                    alt={image.alt}
                    width="900"
                    height="600"
                    loading={priority ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={() => setSrc(historyFallbackImage)}
                />
            </div>
            <figcaption>{image.caption}</figcaption>
        </figure>
    );
}
