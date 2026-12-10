import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/style.css';
import './styles/responsive.css';
import './styles/pages.css';
import './styles/features.css';

/*
  Класс .js на <html> включает мобильное меню с «бургером»:
  без JavaScript меню осталось бы раскрытым (см. responsive.css).
*/
document.documentElement.classList.add('js');

/*
  Для GitHub Pages проект собирается с base = /FBdev/.
  Тот же base нужен BrowserRouter, иначе маршруты не совпадут
  с адресной строкой при перезагрузке глубокой ссылки.
*/
const baseUrl = import.meta.env.BASE_URL;
const basename = baseUrl === '/' ? '/' : baseUrl.replace(/\/$/, '');

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter basename={basename}>
            <App />
        </BrowserRouter>
    </StrictMode>
);
