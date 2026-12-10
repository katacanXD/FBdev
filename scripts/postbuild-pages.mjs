/*
  Постобработка сборки для GitHub Pages.

  SPA использует BrowserRouter, поэтому прямой заход на /FBdev/catalog
  должен возвращать index.html. GitHub Pages отдаёт 404.html для
  несуществующих адресов — копируем туда точку входа приложения.
  Файл .nojekyll отключает обработку Jekyll и сохраняет папку assets.
*/
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';

const indexPath = 'dist/index.html';

if (!existsSync(indexPath)) {
    console.error('Не найден dist/index.html. Сначала выполните vite build.');
    process.exit(1);
}

copyFileSync(indexPath, 'dist/404.html');
writeFileSync('dist/.nojekyll', '');

console.log('GitHub Pages: создан dist/404.html и dist/.nojekyll');
