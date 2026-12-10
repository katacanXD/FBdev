import { useEffect, useRef, useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import FeatureList from '../components/FeatureList.jsx';
import FeedbackForm from '../components/FeedbackForm.jsx';
import MapEmbed from '../components/MapEmbed.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { siteInfo, yandexMapUrl } from '../config/site.js';

const DELIVERY_FEATURES = [
    {
        title: 'Курьером по Москве',
        text: '1–2 дня, 390 руб. Бесплатно при заказе от 5 000 руб.'
    },
    {
        title: 'По России',
        text: 'Почтой России и СДЭК, 3–7 дней, от 450 руб. Отправляем в день оплаты.'
    },
    {
        title: 'Оплата',
        text: 'Картой на сайте, наличными при получении или по счёту для юрлиц.'
    }
];

export default function ContactsPage() {
    usePageMeta(
        'Контакты — Bikes4all',
        'Контакты Bikes4all: адрес, телефон, e-mail, часы работы и доставка запчастей для Yamaha YBR 125.'
    );

    const [isFeedbackSent, setIsFeedbackSent] = useState(false);
    const feedbackSuccessRef = useRef(null);

    useEffect(() => {
        if (isFeedbackSent) {
            feedbackSuccessRef.current?.focus();
        }
    }, [isFeedbackSent]);

    return (
        <>
            <Breadcrumbs items={[
                { label: 'Главная', to: '/' },
                { label: 'Контакты' }
            ]} />

            <section className="section">
                <p className="section__kicker">Связаться</p>
                <h1 className="section__title section__title--page">Контакты</h1>
                <p className="section__lead">
                    Отвечаем на вопросы по наличию, совместимости деталей и доставке.
                    Удобнее всего написать в форме обратной связи ниже.
                </p>

                <dl className="contact-list">
                    <div className="contact-list__row">
                        <dt className="contact-list__term">Телефон</dt>
                        <dd className="contact-list__value">
                            <a href={siteInfo.phoneHref}>{siteInfo.phone}</a>
                        </dd>
                    </div>
                    <div className="contact-list__row">
                        <dt className="contact-list__term">E-mail</dt>
                        <dd className="contact-list__value">
                            <a href={siteInfo.emailHref}>{siteInfo.email}</a>
                        </dd>
                    </div>
                    <div className="contact-list__row">
                        <dt className="contact-list__term">Адрес</dt>
                        <dd className="contact-list__value">{siteInfo.address}</dd>
                    </div>
                    <div className="contact-list__row">
                        <dt className="contact-list__term">Метро</dt>
                        <dd className="contact-list__value">{siteInfo.metro}</dd>
                    </div>
                    <div className="contact-list__row">
                        <dt className="contact-list__term">Часы работы</dt>
                        <dd className="contact-list__value">{siteInfo.hoursWithMsk}</dd>
                    </div>
                </dl>
            </section>

            <section className="section" id="map-section" aria-labelledby="map-title">
                <p className="section__kicker">Как нас найти</p>
                <h2 className="section__title" id="map-title">Мы на карте</h2>

                <MapEmbed />

                <p className="map-caption">
                    Москва, ул. Складочная, 1, стр. 18 · 7 минут от метро «Савёловская» ·{' '}
                    <a href={yandexMapUrl} target="_blank" rel="noopener">
                        Открыть в Яндекс Картах
                    </a>
                </p>
            </section>

            <section className="section" id="delivery">
                <p className="section__kicker">Доставка и оплата</p>
                <h2 className="section__title">Как получить заказ</h2>

                <FeatureList items={DELIVERY_FEATURES} />
            </section>

            <section className="section" id="feedback">
                <h2 className="section__title">Обратная связь</h2>
                <p className="section__lead">
                    Напишите нам — ответим на указанный e-mail в течение рабочего дня.
                </p>

                <FeedbackForm onSuccess={() => setIsFeedbackSent(true)} />

                <p
                    className="success-message"
                    id="feedback-success"
                    role="status"
                    tabIndex={-1}
                    hidden={!isFeedbackSent}
                    ref={feedbackSuccessRef}
                >
                    Сообщение отправлено! Ответим на указанный e-mail.
                </p>
            </section>
        </>
    );
}
