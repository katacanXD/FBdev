/*
  Изображения для страницы истории модели.

  Пока файлов нет, страница показывает запасное фото bike.jpg.
  Чтобы поставить свои снимки, положите их в public/images/history/
  с такими именами:

    ybr-2004.jpg — первое поколение, главное фото страницы;
    ybr-2009.jpg — третье поколение с бескамерными колёсами;
    ybr-2015.jpg — финальные годы выпуска.

  Подойдёт jpg, png или webp — тогда поменяйте расширение здесь.
*/

export const historyFallbackImage = 'images/bike.jpg';

export const historyImages = {
    hero: {
        src: 'images/history/ybr-2004.jpg',
        alt: 'Yamaha YBR 125 первого поколения',
        caption: 'Yamaha YBR 125 · первое поколение, 2004 год'
    },
    thirdGeneration: {
        src: 'images/history/ybr-2009.jpg',
        alt: 'Yamaha YBR 125 третьего поколения с литыми колёсами',
        caption: 'Третье поколение: бескамерные шины и пятиспицевые диски'
    },
    finalYears: {
        src: 'images/history/ybr-2015.jpg',
        alt: 'Yamaha YBR 125 последних лет выпуска',
        caption: 'YBR 125 в России · 2004–2015'
    }
};
