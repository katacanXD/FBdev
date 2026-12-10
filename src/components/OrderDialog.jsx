import { createPortal } from 'react-dom';
import OrderForm from './OrderForm.jsx';

/*
  Модальное окно заявки на главной странице.
  Нативный <dialog> даёт Escape, focus trap и возврат фокуса —
  те же возможности, что были в КР №4.
*/
export default function OrderDialog({ dialogRef, product, onClose, onSuccess }) {
    if (typeof document === 'undefined') {
        return null;
    }

    const handleBackdropClick = (event) => {
        if (event.target === dialogRef.current) {
            onClose?.();
        }
    };

    return createPortal(
        <dialog
            className="order-dialog"
            id="order-dialog"
            ref={dialogRef}
            aria-labelledby="order-dialog-title"
            onClick={handleBackdropClick}
        >
            <h2 className="order-dialog__title" id="order-dialog-title">
                Оформление заявки
            </h2>

            <p className="order-dialog__product" id="order-dialog-product" hidden={!product}>
                Товар: {product?.title}
            </p>

            <OrderForm
                variant="dialog"
                product={product}
                onClose={onClose}
                onSuccess={(order) => {
                    onClose?.();
                    onSuccess?.(order);
                }}
            />
        </dialog>,
        document.body
    );
}
