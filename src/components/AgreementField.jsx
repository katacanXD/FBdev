/*
  Чекбокс согласия на обработку данных: общий для формы заявки
  и формы обратной связи.
*/
export default function AgreementField({ id, checked, error, onChange, onBlur }) {
    const errorId = error ? `${id}-error` : undefined;

    return (
        <div className="order-form__field order-form__field--wide">
            <label className="order-form__label order-form__label--checkbox" htmlFor={id}>
                <input
                    className="order-form__checkbox"
                    id={id}
                    name="agreement"
                    type="checkbox"
                    checked={checked}
                    onChange={onChange}
                    onBlur={onBlur}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={errorId}
                    required
                />
                <span>
                    Я согласен на обработку данных
                    {' '}
                    <span className="form-required" aria-hidden="true">*</span>
                </span>
            </label>
            {error && (
                <p className="form-error" id={errorId}>{error}</p>
            )}
        </div>
    );
}
