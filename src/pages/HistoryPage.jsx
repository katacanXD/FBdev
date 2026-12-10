import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FeatureList from '../components/FeatureList.jsx';
import HistoryFigure from '../components/HistoryFigure.jsx';
import SpecsTable from '../components/SpecsTable.jsx';
import { historyImages } from '../data/history.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

const TIMELINE = [
    {
        period: '2004–2006',
        title: 'Первое поколение',
        text: 'YBR 125 появился в 2004 году как простая и недорогая модель для начинающих: 124-кубовый двигатель воздушного охлаждения, пять передач, цепной привод и минимум электроники. Карбюратор с рычагом подсоса и 18-дюймовые колёса с камерными шинами — всё рассчитано на обслуживание в обычном гараже.'
    },
    {
        period: '2007–2009',
        title: 'Второе поколение',
        text: 'Модель получила новый вакуумный карбюратор, увеличенный пластик под баком и другую цветовую гамму. Расход топлива стал ниже, посадка — удобнее, а лапка коробки передач — длиннее и выше.'
    },
    {
        period: '2009–2010',
        title: 'Третье поколение',
        text: 'Самое заметное обновление: бескамерные шины на пятиспицевых дисках, подогрев карбюратора для холодного запуска, датчик боковой подножки и цепь с X-ring. В Россию эта версия официально поставлялась с 2009 года.'
    },
    {
        period: '2010',
        title: 'Четвёртое поколение',
        text: 'Инжекторная версия YBR125 Factor с развитым боковым пластиком и круглой фарой. Внешность изменилась сильнее, чем за все предыдущие обновления, а двигатель стал экономичнее и чище по экологическим нормам.'
    },
    {
        period: '2015',
        title: 'Финальные годы в России',
        text: 'Официальные поставки в Россию завершились в 2015 году, но модель осталась одной из самых распространённых малокубатурных «классиков» на вторичном рынке. Спрос на запчасти не закончился — именно поэтому Bikes4all собирает их в одном каталоге.'
    }
];

const HISTORY_FEATURES = [
    {
        title: 'Надёжный двигатель',
        text: 'Одноцилиндровый мотор воздушного охлаждения рассчитан на ежедневную эксплуатацию и не требует сложного обслуживания.'
    },
    {
        title: 'Экономичный расход',
        text: 'По паспорту — около 3 л на 100 км в смешанном цикле, а бака на 13 литров хватает на несколько дней городских поездок.'
    },
    {
        title: 'Запчасти в наличии',
        text: 'Расходники, оптика и пластик доступны, а взаимозаменяемость поколений упрощает подбор деталей и ремонт.'
    },
    {
        title: 'Первый мотоцикл',
        text: 'Небольшая снаряжённая масса 122 кг и предсказуемая динамика помогают уверенно освоиться в городе.'
    }
];

const HISTORY_SPECS = [
    ['Двигатель', '123,7 см³, одноцилиндровый, 4-тактный, SOHC, 2 клапана'],
    ['Охлаждение', 'Воздушное'],
    ['Мощность', '10,2 л.с. при 7 800 об/мин'],
    ['Крутящий момент', '9,6 Н·м при 6 000 об/мин'],
    ['Коробка передач', 'Механическая, 5 ступеней'],
    ['Привод', 'Цепь'],
    ['Объём топливного бака', '13 л'],
    ['Снаряжённая масса', '122 кг'],
    ['Максимальная скорость', '110 км/ч'],
    ['Тормоза', 'Передний дисковый, задний барабанный'],
    ['Шины', '2.75-18 спереди, 90/90-18 сзади'],
    ['Годы выпуска в России', '2004–2015']
];

export default function HistoryPage() {
    usePageMeta(
        'История Yamaha YBR 125 — Bikes4all',
        'История Yamaha YBR 125: четыре поколения с 2004 по 2015 год, характеристики модели и причины её популярности в России.'
    );

    return (
        <>
            <Breadcrumbs items={[
                { label: 'Главная', to: '/' },
                { label: 'История YBR 125' }
            ]} />

            <section className="section">
                <p className="section__kicker">Модель</p>
                <h1 className="section__title section__title--page">История Yamaha YBR 125</h1>
                <p className="section__lead">
                    Малокубатурный «классик», с которого начали многие мотоциклисты.
                    Простая конструкция, доступные запчасти и предсказуемый характер
                    сделали его одним из самых массовых мотоциклов в России.
                    Разбираемся, как модель менялась с 2004 по 2015 год.
                </p>

                <HistoryFigure
                    image={historyImages.hero}
                    className="history-figure--hero"
                    priority
                />
            </section>

            <section className="section" id="history-timeline">
                <p className="section__kicker">Хронология</p>
                <h2 className="section__title">Четыре поколения</h2>
                <p className="section__lead">
                    За одиннадцать лет модель прошла путь от простого карбюраторного
                    мотоцикла до инжекторной версии с другим пластиком и светотехникой.
                </p>

                <ol className="history-timeline">
                    {TIMELINE.map((step) => (
                        <li className="history-step" key={step.period}>
                            <p className="history-step__year">{step.period}</p>
                            <div className="history-step__body">
                                <h3 className="history-step__title">{step.title}</h3>
                                <p className="history-step__text">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className="history-gallery">
                    <HistoryFigure image={historyImages.thirdGeneration} />
                    <HistoryFigure image={historyImages.finalYears} />
                </div>
            </section>

            <section className="section">
                <p className="section__kicker">Характер</p>
                <h2 className="section__title">Почему её выбирают</h2>

                <FeatureList items={HISTORY_FEATURES} />
            </section>

            <section className="section" aria-labelledby="history-specs-title">
                <p className="section__kicker">Техника</p>
                <h2 className="section__title" id="history-specs-title">YBR 125 в цифрах</h2>

                <SpecsTable
                    caption="Основные параметры Yamaha YBR 125"
                    rows={HISTORY_SPECS}
                />
            </section>

            <section className="section">
                <p className="section__kicker">В каталоге</p>
                <h2 className="section__title">Детали для YBR 125</h2>
                <p className="section__lead">
                    Оптика, зеркала, пластик, дуги и детали двигателя — всё, что чаще
                    всего нужно при обслуживании модели. Перед заказом уточните год
                    выпуска: крепления и разъёмы у поколений отличаются.
                </p>

                <div className="history-cta">
                    <p className="history-cta__text">
                        Не знаете, какая деталь подойдёт? Оставьте заявку — подберём
                        по модели, году и фото крепления.
                    </p>
                    <div className="history-cta__actions">
                        <Link className="button button--primary" to="/catalog">
                            Смотреть каталог
                        </Link>
                        <Link className="button button--secondary" to="/order">
                            Подобрать деталь
                        </Link>
                    </div>
                </div>

                <p className="history-source">
                    Факты о поколениях и характеристиках сверены с открытыми источниками:{' '}
                    <a
                        href="https://ru.wikipedia.org/wiki/Yamaha_YBR_125"
                        target="_blank"
                        rel="noopener"
                    >
                        Википедия — Yamaha YBR 125
                    </a>.
                </p>
            </section>
        </>
    );
}
