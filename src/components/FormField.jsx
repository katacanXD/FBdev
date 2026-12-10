import { cloneElement } from 'react';

/*
  Переиспользуемое поле формы: подпись, сам контрол, подсказка
  и сообщение об ошибке. Ошибка связана с полем через
  aria-describedby, невалидное поле получает aria-invalid.
*/
export default function FormField({
    id,
    label,
    required = false,
    hint,
    error,
    wide = false,
    children
}) {
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    const control = cloneElement(children, {
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? 'true' : undefined
    });

    return (
        <div className={`order-form__field${wide ? ' order-form__field--wide' : ''}`}>
            <label className="order-form__label" htmlFor={id}>
                {label}
                {required && (
                    <>
                        {' '}
                        <span className="form-required" aria-hidden="true">*</span>
                    </>
                )}
            </label>
            {control}
            {hint && (
                <small className="order-form__hint" id={hintId}>{hint}</small>
            )}
            {error && (
                <p className="form-error" id={errorId}>{error}</p>
            )}
        </div>
    );
}
