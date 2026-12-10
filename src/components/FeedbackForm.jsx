import { useState } from 'react';
import { useFormValidation } from '../hooks/useFormValidation.js';
import AgreementField from './AgreementField.jsx';
import FormField from './FormField.jsx';

const EMPTY_VALUES = {
    name: '',
    email: '',
    message: '',
    agreement: false
};

/*
  Форма обратной связи на странице контактов.
  У неё другая структура полей, поэтому отдельный компонент.
*/
export default function FeedbackForm({ onSuccess }) {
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

        const message = { ...values };

        formRef.current?.reset();
        setValues({ ...EMPTY_VALUES });
        clearErrors();

        onSuccess?.(message);
    };

    return (
        <form
            className="order-form"
            id="feedback-form"
            ref={formRef}
            action="#"
            method="post"
            noValidate
            onSubmit={handleSubmit}
        >
            <p className="form-error-summary" role="alert" hidden={!summary}>
                {summary}
            </p>

            <p className="order-form__hint" id="feedback-form-note">
                Поля, отмеченные звёздочкой (<span aria-hidden="true">*</span>), обязательны для заполнения.
            </p>

            <FormField id="feedback-name" label="Имя" required error={errors.name}>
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

            <FormField id="feedback-email" label="E-mail" required error={errors.email}>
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
                id="feedback-message"
                label="Сообщение"
                required
                wide
                error={errors.message}
            >
                <textarea
                    className="order-form__textarea"
                    name="message"
                    rows={4}
                    placeholder="Чем можем помочь?"
                    value={values.message}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                ></textarea>
            </FormField>

            <AgreementField
                id="feedback-agreement"
                checked={values.agreement}
                error={errors.agreement}
                onChange={handleFieldChange}
                onBlur={handleBlur}
            />

            <div className="order-form__actions">
                <button className="button button--primary" type="submit">
                    Отправить сообщение
                </button>
            </div>
        </form>
    );
}
