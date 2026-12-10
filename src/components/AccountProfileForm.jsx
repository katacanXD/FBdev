import { useState } from 'react';
import { useFormValidation } from '../hooks/useFormValidation.js';
import FormField from './FormField.jsx';

/*
  Редактирование данных профиля. Согласие уже было подтверждено
  при входе, поэтому здесь только три поля.
*/
export default function AccountProfileForm({ account, onSave, onCancel }) {
    const [values, setValues] = useState({
        name: account.name,
        email: account.email,
        phone: account.phone
    });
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
        const { name, value } = event.target;

        setValues((currentValues) => ({
            ...currentValues,
            [name]: value
        }));

        handleChange(event);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!validateAll()) {
            return;
        }

        onSave?.({
            ...account,
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim()
        });

        clearErrors();
    };

    return (
        <form
            className="order-form account-form"
            id="account-profile-form"
            ref={formRef}
            action="#"
            method="post"
            noValidate
            onSubmit={handleSubmit}
        >
            <p className="form-error-summary" role="alert" hidden={!summary}>
                {summary}
            </p>

            <FormField id="account-name" label="Имя" required error={errors.name}>
                <input
                    className="order-form__input"
                    name="name"
                    type="text"
                    minLength={2}
                    autoComplete="given-name"
                    value={values.name}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <FormField id="account-email" label="E-mail" required error={errors.email}>
                <input
                    className="order-form__input"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <FormField
                id="account-phone"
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
                    pattern="^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <div className="order-form__actions">
                <button className="button button--primary" type="submit">
                    Сохранить
                </button>
                <button className="button button--secondary" type="button" onClick={onCancel}>
                    Отмена
                </button>
            </div>
        </form>
    );
}
