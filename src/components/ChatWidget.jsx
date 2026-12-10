import { useEffect, useRef, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import PersonIcon from './PersonIcon.jsx';

const CHAT_STORAGE_KEY = 'bikes4all.chat';
const MAX_MESSAGES = 40;

const WELCOME_MESSAGES = [
    {
        id: 'welcome',
        from: 'consultant',
        text: 'Здравствуйте! Это Bikes4all. Подскажем по наличию, совместимости и доставке. Что ищете?'
    }
];

function createMessageId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function withWelcome(messages) {
    return Array.isArray(messages) && messages.length > 0
        ? messages
        : WELCOME_MESSAGES;
}

function getConsultantReply(text) {
    const normalized = text.toLowerCase();

    if (normalized.includes('достав') || normalized.includes('срок')) {
        return 'По Москве доставляем за 1–2 дня, по России — 3–7 дней. Самовывоз со Складочной улицы бесплатный.';
    }

    if (normalized.includes('фар') || normalized.includes('оптик')) {
        return 'Фара на YBR 125 2009 есть в наличии — 2 880 ₽ со скидкой. Уточните год выпуска, чтобы проверить совместимость.';
    }

    if (normalized.includes('налич') || normalized.includes('есть') || normalized.includes('склад')) {
        return 'Ходовые позиции есть на складе. Напишите, какая деталь нужна и год выпуска мотоцикла, — проверим точное наличие.';
    }

    if (normalized.includes('цен') || normalized.includes('стоим') || normalized.includes('скид')) {
        return 'Цены указаны в каталоге, на фару сейчас действует скидка 10%. Для точного подбора нужен год выпуска YBR 125.';
    }

    if (normalized.includes('пластик') || normalized.includes('обвес')) {
        return 'Пластик подбираем по модели и году. Пришлите фото детали или VIN — подскажем подходящий вариант.';
    }

    return 'Спасибо! Уточните, пожалуйста, модель, год выпуска и что нужно подобрать — консультант ответит в рабочее время.';
}

/*
  Небольшой демо-чат с консультантом. Сообщения хранятся в браузере,
  ответы формируются на клиенте. Виджет стоит в правом нижнем углу,
  а кнопка «Наверх» поднята над ним и скрывается при открытой панели.
*/
export default function ChatWidget() {
    const [storedMessages, setMessages] = useLocalStorage(
        CHAT_STORAGE_KEY,
        WELCOME_MESSAGES
    );
    const [isOpen, setIsOpen] = useState(false);
    const [draft, setDraft] = useState('');
    const [isWaiting, setIsWaiting] = useState(false);

    const launcherRef = useRef(null);
    const inputRef = useRef(null);
    const logRef = useRef(null);
    const timersRef = useRef(new Set());

    const messages = withWelcome(storedMessages);

    useEffect(() => {
        document.documentElement.classList.toggle('chat-open', isOpen);

        return () => document.documentElement.classList.remove('chat-open');
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const timer = window.setTimeout(() => inputRef.current?.focus(), 80);

        return () => window.clearTimeout(timer);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                launcherRef.current?.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    useEffect(() => {
        if (logRef.current) {
            logRef.current.scrollTop = logRef.current.scrollHeight;
        }
    }, [messages, isWaiting, isOpen]);

    useEffect(() => () => {
        timersRef.current.forEach((timer) => window.clearTimeout(timer));
    }, []);

    const closeChat = () => {
        setIsOpen(false);
        window.setTimeout(() => launcherRef.current?.focus(), 0);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const text = draft.trim();

        if (!text) {
            return;
        }

        setMessages((currentMessages) => [
            ...withWelcome(currentMessages),
            { id: createMessageId(), from: 'user', text }
        ].slice(-MAX_MESSAGES));
        setDraft('');
        setIsWaiting(true);

        const timer = window.setTimeout(() => {
            timersRef.current.delete(timer);
            setMessages((currentMessages) => [
                ...withWelcome(currentMessages),
                { id: createMessageId(), from: 'consultant', text: getConsultantReply(text) }
            ].slice(-MAX_MESSAGES));
            setIsWaiting(false);
        }, 800);

        timersRef.current.add(timer);
    };

    return (
        <div className={`chat-widget${isOpen ? ' chat-widget--open' : ''}`}>
            {isOpen && (
                <section
                    className="chat-panel"
                    id="chat-panel"
                    role="dialog"
                    aria-labelledby="chat-title"
                >
                    <header className="chat-panel__head">
                        <span className="chat-panel__avatar" aria-hidden="true">
                            <PersonIcon />
                        </span>
                        <div>
                            <h2 className="chat-panel__title" id="chat-title">
                                Консультант Bikes4all
                            </h2>
                            <p className="chat-panel__status">
                                <span className="chat-panel__dot" aria-hidden="true" />
                                Демо-чат · сообщения в браузере
                            </p>
                        </div>
                        <button
                            className="chat-panel__close"
                            type="button"
                            aria-label="Закрыть чат"
                            onClick={closeChat}
                        >
                            ×
                        </button>
                    </header>

                    <div className="chat-panel__log" role="log" aria-live="polite" ref={logRef}>
                        {messages.map((message) => (
                            <p
                                className={`chat-message chat-message--${message.from}`}
                                key={message.id}
                            >
                                {message.text}
                            </p>
                        ))}
                        {isWaiting && (
                            <p className="chat-message chat-message--consultant chat-message--typing">
                                Консультант печатает…
                            </p>
                        )}
                    </div>

                    <form className="chat-panel__form" onSubmit={handleSubmit}>
                        <label className="visually-hidden" htmlFor="chat-input">
                            Сообщение консультанту
                        </label>
                        <input
                            className="chat-panel__input"
                            id="chat-input"
                            type="text"
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            placeholder="Напишите сообщение…"
                            autoComplete="off"
                            maxLength={500}
                            ref={inputRef}
                        />
                        <button
                            className="button button--primary chat-panel__send"
                            type="submit"
                            disabled={!draft.trim()}
                            aria-label="Отправить сообщение"
                        >
                            →
                        </button>
                    </form>

                    <p className="chat-panel__note">
                        Демо-чат: ответы формируются на сайте, история хранится только в этом браузере.
                    </p>
                </section>
            )}

            <button
                className="chat-launcher"
                type="button"
                aria-expanded={isOpen}
                aria-controls="chat-panel"
                aria-label={isOpen ? 'Закрыть чат' : 'Открыть чат с консультантом'}
                onClick={() => (isOpen ? closeChat() : setIsOpen(true))}
                ref={launcherRef}
            >
                {isOpen ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 8.6 8.6 0 0 1-4.1-1L3 21l2.1-5.2a8.4 8.4 0 1 1 15.9-4.3Z" />
                    </svg>
                )}
                {!isOpen && <span className="chat-launcher__dot" aria-hidden="true" />}
            </button>
        </div>
    );
}
