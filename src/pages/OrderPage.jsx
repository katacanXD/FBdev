import { useEffect, useRef, useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import OrderForm from '../components/OrderForm.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function OrderPage() {
    usePageMeta(
        'Оформление заявки — Bikes4all',
        'Оформление заявки на запчасти для Yamaha YBR 125: подбор детали, консультация по совместимости и доставка.'
    );

    const [isSuccessVisible, setIsSuccessVisible] = useState(false);
    const successRef = useRef(null);

    useEffect(() => {
        if (isSuccessVisible) {
            successRef.current?.focus();
        }
    }, [isSuccessVisible]);

    return (
        <>
            <Breadcrumbs items={[
                { label: 'Главная', to: '/' },
                { label: 'Заявка' }
            ]} />

            <section className="section">
                <p className="section__kicker">Заявка</p>
                <h1 className="section__title section__title--page">Оформление заявки</h1>
                <p className="section__lead">
                    Заполните форму, чтобы оставить заявку на товар или получить
                    консультацию. Мы ответим по указанным контактам в рабочее время.
                </p>

                <OrderForm onSuccess={() => setIsSuccessVisible(true)} />

                <p
                    className="success-message"
                    id="success-message"
                    role="status"
                    tabIndex={-1}
                    hidden={!isSuccessVisible}
                    ref={successRef}
                >
                    Заявка отправлена! Мы свяжемся с вами в указанную дату.
                </p>
            </section>
        </>
    );
}
