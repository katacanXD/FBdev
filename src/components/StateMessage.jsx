/*
  Состояния загрузки, ошибки и пустого списка.
  Используются в каталоге, на главной и на странице товара.
*/

export function LoadingState({ text = 'Загружаем товары…' }) {
    return (
        <div className="state-message" role="status">
            <p className="state-message__text">{text}</p>
        </div>
    );
}

export function ErrorState({ message, onRetry, retryLabel = 'Повторить' }) {
    return (
        <div className="state-message state-message--error" role="alert">
            <p className="state-message__text">{message}</p>
            {onRetry && (
                <button className="button button--secondary" type="button" onClick={onRetry}>
                    {retryLabel}
                </button>
            )}
        </div>
    );
}

export function EmptyState({ title, text, children }) {
    return (
        <div className="state-message">
            {title && <p className="state-message__title">{title}</p>}
            {text && <p className="state-message__text">{text}</p>}
            {children}
        </div>
    );
}
