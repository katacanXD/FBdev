/*
  Bikes4all — данные товаров.
  Практическая работа №15: объект товара и первые функции обработки.
  Массив products понадобится на следующем занятии: вывод каталога,
  фильтрация, сортировка и корзина.
*/

const products = [
    {
        id: 'fara-2009',
        title: 'Фара круглая в комплекте',
        category: 'optics',
        categoryLabel: 'Оптика',
        price: 3200,
        discountPercent: 10,
        rating: 4.8,
        reviews: 126,
        isAvailable: true,
        year: '2009',
        sku: 'B4A-2409',
        image: 'images/fara-kruglaya-komplekt-yamaha-ybr125-2009.jpg',
        alt: 'Фара круглая в комплекте для Yamaha YBR 125',
        description: 'Фара в сборе с кронштейном и поворотниками для YBR 125 2009 года.'
    },
    {
        id: 'povorotniki-2004',
        title: 'Задние поворотники',
        category: 'optics',
        categoryLabel: 'Оптика',
        price: 1450,
        discountPercent: 0,
        rating: 4.5,
        reviews: 58,
        isAvailable: true,
        year: '2004–2008',
        sku: 'B4A-2410',
        image: 'images/povorotniki-zadnie-yamaha-ybr-125-2004-2008.png',
        alt: 'Задние поворотники для Yamaha YBR 125',
        description: 'Пара поворотников с резиновыми ножками для YBR 125 2004–2008 годов.'
    },
    {
        id: 'panel-2004',
        title: 'Приборная панель',
        category: 'electrics',
        categoryLabel: 'Электрика',
        price: 4900,
        discountPercent: 0,
        rating: 4.7,
        reviews: 94,
        isAvailable: true,
        year: '2004–2015',
        sku: 'B4A-2411',
        image: 'images/pribornaya-panel-ybr-125.jpg',
        alt: 'Приборная панель для Yamaha YBR 125',
        description: 'Спидометр и тахометр с подсветкой, разъёмы в комплекте.'
    },
    {
        id: 'zerkala-new',
        title: 'Зеркала нового образца',
        category: 'body',
        categoryLabel: 'Кузов и пластик',
        price: 1900,
        discountPercent: 0,
        rating: 4.3,
        reviews: 41,
        isAvailable: true,
        year: '2004–2015',
        sku: 'B4A-2412',
        image: 'images/zerkala-yamaha-ybr-125-novogo-obrazca.png',
        alt: 'Зеркала нового образца для Yamaha YBR 125',
        description: 'Пара зеркал в чёрных корпусах, регулируемые ножки, крепление M10.'
    },
    {
        id: 'cilindr-150',
        title: 'Цилиндр 150 см³ в комплекте',
        category: 'engine',
        categoryLabel: 'Двигатель',
        price: 8500,
        discountPercent: 15,
        rating: 4.9,
        reviews: 203,
        isAvailable: true,
        year: '2004–2015',
        sku: 'B4A-2413',
        image: 'images/cilindr-150cc-yamaha-ybr125-komplekt.jpg',
        alt: 'Цилиндр 150 см³ в комплекте для Yamaha YBR 125',
        description: 'Цилиндр с поршнем и кольцами: прибавка мощности без доработок.'
    },
    {
        id: 'dugi-zashchitnye',
        title: 'Дуги защитные',
        category: 'body',
        categoryLabel: 'Кузов и пластик',
        price: 2800,
        discountPercent: 0,
        rating: 4.6,
        reviews: 77,
        isAvailable: true,
        year: '2004–2015',
        sku: 'B4A-2414',
        image: 'images/dugi-zashhitnye-yamaha-ybr-125-vid-3.png',
        alt: 'Защитные дуги для Yamaha YBR 125',
        description: 'Дуги двигателя с чёрным покрытием, крепление в штатные точки.'
    },
    {
        id: 'krylo-enduro',
        title: 'Крыло эндуро переднее',
        category: 'body',
        categoryLabel: 'Кузов и пластик',
        price: 2400,
        discountPercent: 0,
        rating: 4.4,
        reviews: 33,
        isAvailable: false,
        year: '2004–2015',
        sku: 'B4A-2415',
        image: 'images/krylo-jenduro-perednee-krasnoe-ybr125.jpg',
        alt: 'Переднее крыло эндуро для Yamaha YBR 125',
        description: 'Красное переднее крыло в стиле эндуро, ставится без переделок.'
    }
];

/*
  Один товар для учебного блока на главной странице.
  Именно он разбирается в ПР №15: цена, скидка, статус и краткое описание.
*/
const product = products[0];
