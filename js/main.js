// ======================================================
// Bikes4all — интерактивность сайта
// Файл разбит на блоки: мобильное меню, модальное окно,
// валидация форм, кнопка «Наверх».
// ======================================================

// ======================================================
// 1. Мобильное меню («бургер»)
// ======================================================
//
// На телефоне меню свёрнуто в кнопку, на планшете и desktop
// меню всегда раскрыто (см. css/responsive.css).
// Кнопка управляет состоянием через aria-expanded.

const siteNav = document.getElementById('site-nav');
const navToggle = document.querySelector('.site-nav__toggle');
const desktopNavQuery = window.matchMedia('(min-width: 768px)');

function closeMobileNav() {
    if (!siteNav || !navToggle) {
        return;
    }

    siteNav.classList.remove('site-nav--open');
    navToggle.setAttribute('aria-expanded', 'false');
}

if (siteNav && navToggle) {
    navToggle.addEventListener('click', () => {
        const isOpen = siteNav.classList.toggle('site-nav--open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // После перехода по ссылке меню больше не нужно держать открытым.
    siteNav.addEventListener('click', (event) => {
        if (event.target.closest('.site-nav__link') && !desktopNavQuery.matches) {
            closeMobileNav();
        }
    });

    // Escape закрывает меню и возвращает фокус на кнопку.
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && siteNav.classList.contains('site-nav--open')) {
            closeMobileNav();
            navToggle.focus();
        }
    });

    // Если пользователь расширил окно, состояние «открыто» больше не актуально.
    desktopNavQuery.addEventListener('change', (event) => {
        if (event.matches) {
            closeMobileNav();
        }
    });
}

// ======================================================
// 2. Модальное окно заявки (главная страница)
// ======================================================

const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button[data-product]');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const dialogProductName = document.getElementById('order-dialog-product');

// Перебираем кнопки «Заказать» в карточках товаров.
if (orderDialog && selectedProductInput) {
    orderButtons.forEach((button) => {
        button.addEventListener('click', () => {
            // Записываем название товара в скрытое поле формы
            // и показываем его пользователю в заголовке окна.
            selectedProductInput.value = button.dataset.product;

            if (dialogProductName) {
                dialogProductName.textContent = `Товар: ${button.dataset.product}`;
                dialogProductName.hidden = false;
            }

            orderDialog.showModal();
        });
    });
}

if (orderDialog && closeDialogButton) {
    closeDialogButton.addEventListener('click', () => {
        orderDialog.close();
    });

    // Клик по затемнённому фону тоже закрывает окно.
    orderDialog.addEventListener('click', (event) => {
        if (event.target === orderDialog) {
            orderDialog.close();
        }
    });
}

// ======================================================
// 3. Валидация форм и сообщения об ошибках
// ======================================================
//
// Формы используют встроенную HTML-валидацию (required, type,
// minlength, pattern), но сообщения показываем свои: они
// остаются на экране и связаны с полем через aria-describedby.

/**
 * Возвращает понятный текст ошибки для поля.
 */
function getFieldErrorMessage(field) {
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

/**
 * Создаёт сообщение об ошибке под полем и связывает его с полем.
 */
function showFieldError(field) {
    if (!field.willValidate) {
        return;
    }

    const errorId = `${field.id || field.name}-error`;
    let errorElement = document.getElementById(errorId);
    const fieldBox = field.closest('.order-form__field') || field.parentElement;

    if (!errorElement) {
        errorElement = document.createElement('p');
        errorElement.className = 'form-error';
        errorElement.id = errorId;
        fieldBox.append(errorElement);
    }

    errorElement.textContent = getFieldErrorMessage(field);

    // Сохраняем исходный aria-describedby (например, подсказку о формате телефона).
    if (!('describedbyInit' in field.dataset)) {
        field.dataset.describedbyInit = field.getAttribute('aria-describedby') || '';
    }

    const describedBy = [field.dataset.describedbyInit, errorId].filter(Boolean).join(' ');
    field.setAttribute('aria-describedby', describedBy);
    field.setAttribute('aria-invalid', 'true');
}

/**
 * Убирает сообщение об ошибке и признак невалидности.
 */
function clearFieldError(field) {
    const errorElement = document.getElementById(`${field.id || field.name}-error`);

    if (errorElement) {
        errorElement.remove();
    }

    field.removeAttribute('aria-invalid');

    if ('describedbyInit' in field.dataset) {
        const initialValue = field.dataset.describedbyInit;
        if (initialValue) {
            field.setAttribute('aria-describedby', initialValue);
        } else {
            field.removeAttribute('aria-describedby');
        }
    }
}

/**
 * Проверяет форму, показывает ошибки и краткое сообщение над формой.
 * Возвращает true, если форма валидна.
 */
function validateForm(form) {
    const fields = Array.from(form.elements).filter((element) => element.willValidate);
    const invalidFields = [];

    fields.forEach((field) => {
        if (field.checkValidity()) {
            clearFieldError(field);
        } else {
            showFieldError(field);
            invalidFields.push(field);
        }
    });

    let summary = form.querySelector('.form-error-summary');

    if (invalidFields.length === 0) {
        if (summary) {
            summary.hidden = true;
            summary.textContent = '';
        }
        return true;
    }

    if (!summary) {
        summary = document.createElement('p');
        summary.className = 'form-error-summary';
        summary.setAttribute('role', 'alert');
        form.prepend(summary);
    }

    const word = invalidFields.length === 1 ? 'поле' : 'полей';
    summary.textContent = `Проверьте форму: ${invalidFields.length} ${word} с ошибкой.`;
    summary.hidden = false;

    // Переводим фокус в первое проблемное поле.
    invalidFields[0].focus();

    return false;
}

/**
 * Показывает сообщение об успешной отправке и переводит на него фокус.
 */
function showSuccessMessage(message) {
    if (!message) {
        return;
    }

    message.hidden = false;
    message.focus();
}

/**
 * Навешивает валидацию на форму заявки или обратной связи.
 */
function setupForm(formId, successId, dialogToClose) {
    const form = document.getElementById(formId);
    const success = document.getElementById(successId);

    if (!form) {
        return;
    }

    form.addEventListener('submit', (event) => {
        // Отменяем стандартную отправку: backend пока не подключён.
        event.preventDefault();

        if (!validateForm(form)) {
            return;
        }

        form.reset();

        // После reset() убираем все сообщения об ошибках.
        Array.from(form.elements).forEach((field) => {
            if (field.willValidate) {
                clearFieldError(field);
            }
        });

        if (dialogToClose) {
            dialogToClose.close();
        }

        showSuccessMessage(success);
    });

    // Проверяем поле, когда пользователь его покидает.
    Array.from(form.elements).forEach((field) => {
        if (!field.willValidate) {
            return;
        }

        field.addEventListener('blur', () => {
            if (!field.checkValidity()) {
                showFieldError(field);
            }
        });

        field.addEventListener('input', () => {
            if (field.checkValidity()) {
                clearFieldError(field);
            }
        });
    });
}

setupForm('order-form', 'success-message', orderDialog);
setupForm('feedback-form', 'feedback-success');

// ======================================================
// 4. Кнопка «Наверх»
// ======================================================

const scrollTopLinks = document.querySelectorAll('.scroll-top');

/**
 * Кнопка появляется только после прокрутки, чтобы не закрывать
 * содержимое первого экрана на телефоне.
 */
function updateScrollTopVisibility() {
    const isVisible = window.scrollY > 400;

    scrollTopLinks.forEach((link) => {
        link.classList.toggle('scroll-top--visible', isVisible);
    });
}

scrollTopLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });

        const skipLink = document.querySelector('.skip-link');
        if (skipLink) {
            skipLink.focus({ preventScroll: true });
        }
    });
});

window.addEventListener('scroll', updateScrollTopVisibility, { passive: true });
updateScrollTopVisibility();
