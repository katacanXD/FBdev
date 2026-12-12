import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { siteInfo, siteNavItems } from '../config/site.js';
import PersonIcon from './PersonIcon.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function SiteHeader() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    // После перехода по ссылке мобильное меню больше не нужно.
    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    // Если окно расширили до desktop-раскладки, состояние «открыто» неактуально.
    useEffect(() => {
        const desktopNavQuery = window.matchMedia('(min-width: 900px)');
        const handleChange = (event) => {
            if (event.matches) {
                setIsOpen(false);
            }
        };

        desktopNavQuery.addEventListener('change', handleChange);

        return () => desktopNavQuery.removeEventListener('change', handleChange);
    }, []);

    // Escape закрывает меню и возвращает фокус на кнопку.
    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                document.querySelector('.site-nav__toggle')?.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const mainNavItems = siteNavItems.filter((item) => item.to !== '/account');

    return (
        <header className="site-header">
            <div className="site-header__inner">
                <NavLink className="site-header__logo" to="/">
                    {siteInfo.name}
                </NavLink>

                {/*
                  Кабинет и тема — отдельные утилитарные действия,
                  а не пункты основной навигации.
                */}
                <div className="site-header__actions">
                    <ThemeToggle />

                    <NavLink
                        className={({ isActive }) => (
                            `site-header__account${isActive ? ' site-header__account--active' : ''}`
                        )}
                        to="/account"
                        aria-label="Личный кабинет"
                        title="Личный кабинет"
                    >
                        <PersonIcon className="site-header__account-icon" />
                    </NavLink>

                    <button
                        className="site-nav__toggle"
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls="site-nav"
                        onClick={() => setIsOpen((open) => !open)}
                    >
                        <span className="site-nav__toggle-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Меню</span>
                    </button>
                </div>

                <nav
                    className={`site-nav${isOpen ? ' site-nav--open' : ''}`}
                    id="site-nav"
                    aria-label="Основная навигация"
                >
                    <ul className="site-nav__list">
                        {mainNavItems.map((item) => (
                            <li className="site-nav__item" key={item.to}>
                                <NavLink
                                    className={({ isActive }) => (
                                        `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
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
            </div>
        </header>
    );
}
