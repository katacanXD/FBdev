/*
  Единые данные магазина.
  Раньше телефон, адрес и часы работы повторялись в пяти HTML-файлах.
  Теперь они собраны в одном месте, а компоненты подставляют их.
*/

export const siteInfo = {
    name: 'Bikes4all',
    phone: '+7 (495) 145-20-90',
    phoneHref: 'tel:+74951452090',
    email: 'zakaz@bikes4all.ru',
    emailHref: 'mailto:zakaz@bikes4all.ru',
    address: '127018, Москва, ул. Складочная, 1, стр. 18',
    metro: 'Савёловская, 7 минут пешком',
    hours: 'Пн–Пт 10:00–20:00, Сб–Вс 11:00–18:00',
    hoursWithMsk: 'Пн–Пт 10:00–20:00, Сб–Вс 11:00–18:00 (МСК)',
    telegramUrl: 'https://t.me/bikes4all',
    telegramLabel: '@bikes4all',
    copyright: '© 2026 Bikes4all. Все права защищены.',
    disclaimer: 'Информация на сайте не является публичной офертой.'
};

export const yandexMapUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(siteInfo.address)}`;

export const siteNavItems = [
    { to: '/', label: 'Главная', end: true },
    { to: '/catalog', label: 'Каталог' },
    { to: '/history', label: 'История' },
    { to: '/contacts', label: 'Контакты' },
    { to: '/order', label: 'Заявка' },
    { to: '/account', label: 'Кабинет' }
];
