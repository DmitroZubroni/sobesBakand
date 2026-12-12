# Sobes — подготовка к собеседованиям

Личный сайт с вопросами для собеседований Java-разработчика. Вопросы разложены по разделам и
подразделам. У каждого вопроса три вкладки: подробный ответ, краткий ответ «как на собесе» и
код с пояснениями.

- **Сайт** — этот репозиторий: Next.js 16, React 19, Tailwind 4.
- **Материалы** — отдельный закрытый репозиторий [sobesMaterials](https://github.com/DmitroZubroni/sobesMaterials),
  подключён сюда подмодулем в папку `materials/`. Формат вопросов описан в `materials/README.md`.

## Запуск

```bash
git clone --recurse-submodules git@github.com:DmitroZubroni/sobesBakand.git sobes
cd sobes
npm ci
npm run dev          # http://localhost:3000
```

Если репозиторий уже склонирован без материалов: `git submodule update --init`.

| Команда | Что делает |
|---|---|
| `npm run dev` | сайт для работы; правки в `materials/` видны после обновления страницы |
| `npm run build` | статическая сборка всех страниц из материалов |
| `npm start` | запуск собранного сайта |
| `npm run typecheck` | проверка типов |

## Документация

| Документ | О чём |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | из чего состоит система и как данные попадают на страницу |
| [docs/web/STRUCTURE.md](docs/web/STRUCTURE.md) | где что лежит — дерево файлов с назначением |
| [docs/web/REFERENCE.md](docs/web/REFERENCE.md) | как работает каждая функция сайта и почему так |
| [docs/DESIGN.md](docs/DESIGN.md) | оформление, токены и проверка вёрстки |
| [docs/decisions.md](docs/decisions.md) | журнал решений |
| [docs/glossary.md](docs/glossary.md) | термины проекта |
