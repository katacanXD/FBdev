import { useState } from 'react';
import { useFormValidation } from '../hooks/useFormValidation.js';
import { submitOrder } from '../lib/orders.js';
import AgreementField from './AgreementField.jsx';
import FormField from './FormField.jsx';

const EMPTY_VALUES = {
    name: '',
    email: '',
    phone: '',
    date: '',
    topic: '',
    comment: '',
    agreement: false
};

/*
  Форма заявки. Используется на странице /order и в диалоге на главной.
  variant: 'page' | 'dialog' — влияет только на подпись комментария
  и кнопку «Закрыть».
*/
export default function OrderForm({ variant = 'page', product = null, onSuccess, onClose }) {
    const [values, setValues] = useState({ ...EMPTY_VALUES });
    const {
        formRef,
        errors,
        summary,
        validateAll,
        handleBlur,
        handleChange,
        clearErrors
    } = useFormValidation();

    const isDialog = variant === 'dialog';

    const handleFieldChange = (event) => {
        const { name, type, checked, value } = event.target;

        setValues((currentValues) => ({
            ...currentValues,
            [name]: type === 'checkbox' ? checked : value
        }));

        handleChange(event);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!validateAll()) {
            return;
        }

        const order = {
            ...values,
            product: product?.id || '',
            productTitle: product?.title || '',
            source: variant
        };

        formRef.current?.reset();
        setValues({ ...EMPTY_VALUES });
        clearErrors();

        // Локальная запись + POST /api/orders (если сервер запущен).
        submitOrder(order);

        onSuccess?.(order);
    };

    return (
        <form
            className="order-form"
            id="order-form"
            ref={formRef}
            action="#"
            method="post"
            noValidate
            onSubmit={handleSubmit}
        >
            <p className="form-error-summary" role="alert" hidden={!summary}>
                {summary}
            </p>

            {product && (
                <input
                    id="selected-product"
                    name="product"
                    type="hidden"
                    value={product.id}
                    readOnly
                />
            )}

            <p className="order-form__hint" id="order-form-note">
                Поля, отмеченные звёздочкой (<span aria-hidden="true">*</span>), обязательны для заполнения.
            </p>

            <FormField id="order-name" label="Имя" required error={errors.name}>
                <input
                    className="order-form__input"
                    name="name"
                    type="text"
                    placeholder="Введите ваше имя"
                    minLength={2}
                    autoComplete="given-name"
                    value={values.name}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <FormField id="order-email" label="E-mail" required error={errors.email}>
                <input
                    className="order-form__input"
                    name="email"
                    type="email"
                    placeholder="example@mail.ru"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <FormField
                id="order-phone"
                label="Телефон"
                required
                hint="Формат: +7 (900) 000-00-00"
                error={errors.phone}
            >
                <input
                    className="order-form__input"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="+7 (900) 000-00-00"
                    pattern="^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <FormField id="order-date" label="Дата связи" error={errors.date}>
                <input
                    className="order-form__input"
                    name="date"
                    type="date"
                    value={values.date}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                />
            </FormField>

            <FormField id="order-topic" label="Тема заявки" required error={errors.topic}>
                <select
                    className="order-form__select"
                    name="topic"
                    value={values.topic}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                >
                    <option value="">Выберите тему</option>
                    <option value="product">Заказ товара</option>
                    <option value="consultation">Консультация</option>
                    <option value="delivery">Доставка</option>
                </select>
            </FormField>

            <FormField
                id="order-comment"
                label="Комментарий"
                wide
                error={errors.comment}
            >
                <textarea
                    className="order-form__textarea"
                    name="comment"
                    rows={4}
                    placeholder={isDialog
                        ? 'Укажите дополнительную информацию'
                        : 'Укажите модель, год выпуска и что нужно подобрать'}
                    value={values.comment}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                ></textarea>
            </FormField>

            <AgreementField
                id="order-agreement"
                checked={values.agreement}
                error={errors.agreement}
                onChange={handleFieldChange}
                onBlur={handleBlur}
            />

            <div className="order-form__actions">
                {isDialog && (
                    <button
                        className="button button--secondary"
                        type="button"
                        id="close-order-dialog"
                        onClick={onClose}
                    >
                        Закрыть
                    </button>
                )}
                <button className="button button--primary" type="submit">
                    Отправить заявку
                </button>
            </div>
        </form>
    );
}
