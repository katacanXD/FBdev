/*
  Валидация формы: состояние ошибок, сводка и фокус на первом
  невалидном поле. Сообщения берутся из lib/validation.js,
  проверка — встроенная HTML-валидация браузера.
*/

import { useCallback, useRef, useState } from 'react';
import { getFieldErrorMessage, getFormSummaryMessage } from '../lib/validation.js';

export function useFormValidation() {
    const formRef = useRef(null);
    const [errors, setErrors] = useState({});
    const [summary, setSummary] = useState('');

    const setFieldError = useCallback((field, message) => {
        setErrors((currentErrors) => {
            if ((currentErrors[field.name] || '') === message) {
                return currentErrors;
            }

            const nextErrors = { ...currentErrors };

            if (message) {
                nextErrors[field.name] = message;
            } else {
                delete nextErrors[field.name];
            }

            return nextErrors;
        });
    }, []);

    const validateField = useCallback((field) => {
        if (!field || !field.willValidate) {
            return true;
        }

        const message = field.checkValidity() ? '' : getFieldErrorMessage(field);

        setFieldError(field, message);

        return !message;
    }, [setFieldError]);

    /*
      Пустые поля и чекбокс проверяем только при отправке формы:
      иначе после успешной отправки появлялась бы ошибка на уже
      очищенном поле.
    */
    const handleBlur = useCallback((event) => {
        const field = event.target;

        if (!field || !field.willValidate) {
            return;
        }

        if (field.type === 'checkbox' || field.value.trim() === '') {
            return;
        }

        validateField(field);
    }, [validateField]);

    const handleChange = useCallback((event) => {
        const field = event.target;

        if (!field || !field.willValidate) {
            return;
        }

        if (field.checkValidity()) {
            setFieldError(field, '');
        }
    }, [setFieldError]);

    const validateAll = useCallback(() => {
        const form = formRef.current;

        if (!form) {
            return false;
        }

        const fields = Array.from(form.elements).filter((field) => field.willValidate);
        const nextErrors = {};
        const invalidFields = [];

        fields.forEach((field) => {
            if (!field.checkValidity()) {
                nextErrors[field.name] = getFieldErrorMessage(field);
                invalidFields.push(field);
            }
        });

        setErrors(nextErrors);

        if (invalidFields.length > 0) {
            setSummary(getFormSummaryMessage(invalidFields.length));
            invalidFields[0].focus();

            return false;
        }

        setSummary('');

        return true;
    }, []);

    const clearErrors = useCallback(() => {
        setErrors({});
        setSummary('');
    }, []);

    return {
        formRef,
        errors,
        summary,
        validateAll,
        validateField,
        handleBlur,
        handleChange,
        clearErrors
    };
}
