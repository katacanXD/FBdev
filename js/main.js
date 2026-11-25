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
            // В скрытое поле пишем id товара для API,
            // а пользователю показываем название.
            selectedProductInput.value = button.dataset.productId || button.dataset.product;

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
 * Собирает данные формы в обычный объект для отправки на сервер.
 */
function collectFormData(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    const agreement = form.querySelector('[name="agreement"]');

    data.agreement = agreement ? agreement.checked : false;

    return data;
}

/**
 * Отправляет заявку на Go-сервер (папка server/).
 * Если сайт открыт как статика без сервера, форма остаётся
 * демонстрационной: показываем успех и пишем причину в консоль.
 */
async function sendOrderToServer(order) {
    try {
        const response = await fetch('api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });

        if (!response.ok) {
            const problem = await response.json().catch(() => ({}));
            console.warn('Заявка не сохранена на сервере:', response.status, problem);
            return;
        }

        const saved = await response.json();
        console.info('Заявка сохранена на Go-сервере, номер:', saved.id);
    } catch (error) {
        console.info(
            'Go-сервер недоступен — заявка обработана в демонстрационном режиме.',
            error.message
        );
    }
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
        // Отменяем стандартную отправку: данные уходят на Go-сервер
        // через fetch, а без сервера форма работает как демонстрация.
        event.preventDefault();

        if (!validateForm(form)) {
            return;
        }

        const order = collectFormData(form);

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

        // На Go-сервер уходит только заявка: у формы обратной связи
        // другая структура полей, для неё API пока не предусмотрено.
        if (formId === 'order-form') {
            sendOrderToServer(order);
        }
    });

    // Проверяем поле, когда пользователь его покидает.
    Array.from(form.elements).forEach((field) => {
        if (!field.willValidate) {
            return;
        }

        field.addEventListener('blur', () => {
            // Пустые поля и чекбокс проверяем только при отправке формы:
            // иначе после успешной отправки и reset() появлялась бы
            // ошибка «Заполните это поле» на уже очищенном поле.
            if (field.type === 'checkbox' || field.value.trim() === '') {
                return;
            }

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

// ======================================================
// 5. Практическая работа №15 — товар, расчёты и вывод
// ======================================================
//
// Функции работают с объектом товара из js/data.js.
// Сначала считаем числа, а строку форматируем в самом конце:
// так цена не превращается в строку раньше времени.
// На страницу данные выводятся через textContent, а не innerHTML:
// textContent показывает строку как текст и не выполняет разметку.

const priceFormatter = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
});

/**
 * Форматирует число в цену: 3200 → «3 200 руб.».
 */
function formatPrice(price) {
    return `${priceFormatter.format(price)} руб.`;
}

/**
 * Размер скидки в рублях.
 */
function calculateDiscount(price, discountPercent) {
    return price * discountPercent / 100;
}

/**
 * Итоговая цена после скидки.
 */
function calculateFinalPrice(price, discountPercent) {
    return price - calculateDiscount(price, discountPercent);
}

/**
 * Статус наличия товара.
 */
function getProductStatus(item) {
    if (item.isAvailable) {
        return 'В наличии';
    }

    return 'Нет в наличии';
}

/**
 * Краткое описание товара для карточки или консоли.
 */
function createProductSummary(item) {
    const finalPrice = calculateFinalPrice(item.price, item.discountPercent);

    return `${item.title}: ${formatPrice(finalPrice)}. Статус: ${getProductStatus(item)}.`;
}

/**
 * Учебный блок на главной странице: результаты в консоль
 * и безопасный вывод текста на страницу.
 */
function initProductDemo() {
    const messageElement = document.querySelector('.js-message');
    const outputElement = document.querySelector('.product-output');

    if (!messageElement || !outputElement) {
        return;
    }

    if (typeof product === 'undefined') {
        messageElement.textContent = 'Не найден файл js/data.js.';
        return;
    }

    const discountValue = calculateDiscount(product.price, product.discountPercent);
    const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
    const summary = createProductSummary(product);

    // Операторы сравнения и логические операторы.
    const isDiscounted = product.discountPercent > 0;
    const canOrder = product.price > 0 && product.isAvailable === true;

    console.log('ПР №15. Объект товара:', product);
    console.table(product);
    console.log('formatPrice:', formatPrice(product.price));
    console.log('calculateDiscount:', discountValue);
    console.log('calculateFinalPrice:', finalPrice);
    console.log('getProductStatus:', getProductStatus(product));
    console.log('createProductSummary:', summary);
    console.log('Есть скидка:', isDiscounted, '| Можно заказать:', canOrder);

    messageElement.textContent = 'JavaScript подключён корректно.';

    outputElement.textContent = [
        product.title,
        `Цена: ${formatPrice(product.price)}`,
        `Скидка ${product.discountPercent}%: ${formatPrice(discountValue)}`,
        `Итоговая цена: ${formatPrice(finalPrice)}`,
        `Статус: ${getProductStatus(product)}`,
        '',
        summary
    ].join('\n');
}

initProductDemo();
