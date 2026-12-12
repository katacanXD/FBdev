import { Link, NavLink } from 'react-router-dom';
import { siteInfo, siteNavItems } from '../config/site.js';

/*
  Навигация в подвале повторяет шапку, но без пункта «Контакты»:
  контактная информация стоит рядом отдельным блоком.
*/
const FOOTER_NAV_ITEMS = siteNavItems.filter((item) => item.to !== '/contacts');

const FOOTER_ICONS = {
    address: (
        <>
            <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
            <circle cx="12" cy="10" r="2.4" />
        </>
    ),
    phone: (
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
    ),
    email: (
        <>
            <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
            <path d="m4 7 8 5.6L20 7" />
        </>
    ),
    hours: (
        <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7.5V12l3 2" />
        </>
    ),
    telegram: (
        <>
            <path d="M21.5 4.4 18.7 20a1 1 0 0 1-1.6.6l-4.6-3.4-2.2 2.1a.8.8 0 0 1-1.4-.44l-.5-4.2L19 6.4c.4-.35-.1-.7-.5-.45L6.7 12.9 2.9 11.7c-.8-.26-.8-1.1 0-1.36L20.3 3.3c.75-.25 1.45.3 1.2 1.1Z" />
        </>
    )
};

function FooterIcon({ name }) {
    return (
        <svg className="site-footer__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {FOOTER_ICONS[name]}
        </svg>
    );
}

export default function SiteFooter() {
    return (
        <footer className="site-footer">
            <div className="site-footer__inner">
                <div className="site-footer__brand-col">
                    <Link className="site-footer__logo" to="/">
                        {siteInfo.name}
                    </Link>
                    <p className="site-footer__about">
                        Запчасти для Yamaha YBR 125: оптика, пластик, зеркала и детали двигателя.
                        Подбираем по модели и году выпуска, отправляем по всей России.
                    </p>
                    <p className="site-footer__about">
                        Доставка по Москве — 1–2 дня, по России — 3–7 дней.
                        Оплата картой, наличными при получении или по счёту.
                    </p>
                </div>

                <nav className="site-footer__col site-footer__nav-col" aria-labelledby="footer-nav-title">
                    <h2 className="site-footer__title" id="footer-nav-title">Навигация</h2>
                    <ul className="site-footer__nav">
                        {FOOTER_NAV_ITEMS.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    className={({ isActive }) => (
                                        `site-footer__link${isActive ? ' site-footer__link--active' : ''}`
                                    )}
                                    end={item.end}
                                    to={item.to}
                                >
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="site-footer__col">
                    <h2 className="site-footer__title">Контакты</h2>
                    <ul className="site-footer__contacts">
                        <li className="site-footer__contact">
                            <FooterIcon name="address" />
                            <span>{siteInfo.address}</span>
                        </li>
                        <li className="site-footer__contact">
                            <FooterIcon name="phone" />
                            <a href={siteInfo.phoneHref}>{siteInfo.phone}</a>
                        </li>
                        <li className="site-footer__contact">
                            <FooterIcon name="hours" />
                            <span>{siteInfo.hours}</span>
                        </li>
                        <li className="site-footer__contact">
                            <FooterIcon name="email" />
                            <a href={siteInfo.emailHref}>{siteInfo.email}</a>
                        </li>
                        {/* Соцсеть — под почтой. */}
                        <li className="site-footer__contact">
                            <FooterIcon name="telegram" />
                            <a
                                href={siteInfo.telegramUrl}
                                target="_blank"
                                rel="noopener"
                                aria-label={`Telegram: ${siteInfo.telegramLabel}`}
                            >
                                Telegram · {siteInfo.telegramLabel}
                            </a>
                        </li>
                    </ul>
                </div>
            </div>

            <p className="site-footer__brand" aria-hidden="true">{siteInfo.name}</p>

            <div className="site-footer__bottom">
                <p className="site-footer__copyright">{siteInfo.copyright}</p>
                <p className="site-footer__disclaimer">{siteInfo.disclaimer}</p>
            </div>
        </footer>
    );
}
