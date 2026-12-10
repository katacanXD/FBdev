import { useState } from 'react';
import { useFormValidation } from '../hooks/useFormValidation.js';
import AgreementField from './AgreementField.jsx';
import FormField from './FormField.jsx';

const EMPTY_VALUES = {
    name: '',
    email: '',
    phone: '',
    agreement: false
};

/*
  Демонстрационный вход в личный кабинет.
  Серверной авторизации в проекте нет, поэтому пароль не запрашивается,
  а данные сохраняются в localStorage этого браузера.
*/
export default function AccountLoginForm({ onLogin }) {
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

        onLogin?.({
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim()
        });

        formRef.current?.reset();
        setValues({ ...EMPTY_VALUES });
        clearErrors();
    };

    return (
        <form
            className="order-form"
            id="account-login-form"
            ref={formRef}
            action="#"
            method="post"
            noValidate
            onSubmit={handleSubmit}
        >
            <p className="form-error-summary" role="alert" hidden={!summary}>
                {summary}
            </p>

            <p className="order-form__hint" id="account-login-note">
                Демо-режим: пароль не нужен, данные хранятся только в этом браузере.
            </p>

            <FormField id="account-name" label="Имя" required error={errors.name}>
                <input
                    className="order-form__input"
                    name="name"
                    type="text"
                    placeholder="Как к вам обращаться"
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
                    placeholder="example@mail.ru"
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
                    placeholder="+7 (900) 000-00-00"
                    pattern="^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={handleFieldChange}
                    onBlur={handleBlur}
                    required
                />
            </FormField>

            <AgreementField
                id="account-agreement"
                checked={values.agreement}
                error={errors.agreement}
                onChange={handleFieldChange}
                onBlur={handleBlur}
            />

            <div className="order-form__actions">
                <button className="button button--primary" type="submit">
                    Войти в кабинет
                </button>
            </div>
        </form>
    );
}
