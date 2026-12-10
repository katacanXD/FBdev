/*
  Тексты ошибок формы.
  Логика и формулировки перенесены из js/main.js: используется
  встроенная HTML-валидация (required, type, minlength, pattern),
  но сообщения показывает интерфейс — рядом с полем и в сводке.
*/

import { pluralize } from './format.js';

export function getFieldErrorMessage(field) {
    const validity = field.validity;

    if (validity.valueMissing) {
        if (field.type === 'checkbox') {
            return 'Отметьте согласие на обработку данных.';
        }

        if (field.tagName === 'SELECT') {
            return 'Выберите значение из списка.';
        }

        return 'Заполните это поле.';
    }

    if (validity.typeMismatch) {
        return field.type === 'email'
            ? 'Введите корректный e-mail, например name@mail.ru.'
            : 'Проверьте формат значения.';
    }

    if (validity.patternMismatch) {
        return field.type === 'tel'
            ? 'Введите телефон в формате +7 (900) 000-00-00.'
            : 'Значение не соответствует требуемому формату.';
    }

    if (validity.tooShort) {
        return `Введите не меньше ${field.minLength} символов.`;
    }

    if (validity.rangeUnderflow) {
        return `Значение не может быть меньше ${field.min}.`;
    }

    return 'Проверьте значение поля.';
}

export function getFormSummaryMessage(invalidCount) {
    const word = pluralize(invalidCount, 'поле', 'поля', 'полей');

    return `Проверьте форму: ${invalidCount} ${word} с ошибкой.`;
}
