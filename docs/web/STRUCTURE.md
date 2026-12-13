# Структура сайта

Дерево отражает реальные файлы. Добавили или удалили файл — поправьте эту страницу тем же коммитом.

```
sobes/
├── materials/                         Подмодуль sobesMaterials: всё, что показывает сайт (формат — materials/README.md)
├── src/
│   ├── app/                           Страницы (Next.js App Router), все статические
│   │   ├── layout.tsx                 Корень: шрифты, скрипт темы до отрисовки, Shell и окно поиска
│   │   ├── page.tsx                   Главная: первый экран с прогрессом, карточки разделов, «На повторение»
│   │   ├── [section]/page.tsx         Раздел: карточка обзора, карточки подразделов с прогрессом
│   │   ├── [section]/guide/page.tsx   Обзор раздела из GUIDE.md: текст и оглавление
│   │   ├── [section]/[sub]/page.tsx   Подраздел: нумерованный список вопросов со статусом и уровнем
│   │   ├── [section]/[sub]/[question]/page.tsx   Вопрос: заголовок, теги, HTML трёх вкладок → QuestionView
│   │   ├── not-found.tsx              404 с подсказкой про поиск
│   │   ├── globals.css                Токены оформления (обе темы), слой стиля, текст ответа .doc, подсветка кода
│   │   └── icon.svg                   Значок вкладки браузера
│   ├── components/
│   │   ├── shell.tsx                  Шапка, меню разделов (слева на ≥ 1024 px), нижняя панель на телефоне, тема
│   │   ├── search.tsx                 Кнопка и окно поиска (<dialog>), ранжирование результатов, клавиши / и ⌘K
│   │   ├── question-view.tsx          Вкладки ответа, отметки, «Скопировать» у кода, соседние вопросы, клавиши
│   │   ├── progress-widgets.tsx       Всё, что зависит от прогресса: Overview, CardProgress, StatusMark, RepeatList
│   │   ├── ui.tsx                     Кнопки, полоса прогресса, уровень, тег, «хлебные крошки», пустое состояние
│   │   └── icons.tsx                  Набор линейных иконок, цвет раздела, знак сайта
│   └── lib/
│       ├── materials.ts               Чтение materials/: разделы, подразделы, вопросы, вкладки; данные для меню и поиска
│       ├── markdown.ts                Markdown → HTML на сервере: шапка блока кода, подсветка, обёртка таблиц, якоря и оглавление
│       ├── progress.ts                Хранилище отметок в localStorage + хук useProgress
│       ├── typograph.ts               Типографика заголовков: неразрывные пробелы, тире, «ёлочки»
│       └── plural.ts                  Склонение по числу: «1 вопрос», «3 вопроса», «5 вопросов»
├── docs/                              Документация (этот файл — docs/web/STRUCTURE.md)
├── .claude/CLAUDE.md                  Инструкция для ИИ-агента (вне корня, чтобы корень был только про сборку)
├── AGENTS.md                          Правила Next.js для агента — создаёт и обновляет сам next dev, не удалять
├── .gitmodules                        Адрес подмодуля materials
├── next.config.ts · tsconfig.json · postcss.config.mjs   tsconfig кладёт кэш сборки типов в .next/cache, а не в корень
├── next-env.d.ts                      Создаёт Next.js, в git не попадает
├── README.md                          Короткое описание и ссылки на документацию
├── .npmrc                             ignore-scripts, min-release-age — защита цепочки поставок
└── package.json
```

## Куда идти за типовой правкой

| Задача | Файл |
|---|---|
| Новый вопрос, раздел, подраздел | `materials/` — код не трогаем |
| Обзор раздела | `materials/<раздел>/GUIDE.md`, страница — `src/app/[section]/guide/page.tsx` |
| Новая иконка раздела | `src/components/icons.tsx`, объект `PATHS` |
| Новое название вкладки в Markdown (например, `# Пример`) | `src/lib/materials.ts`, объект `TABS` |
| Цвета, шрифты, скругления | `src/app/globals.css` — только блоком из каталога (см. [DESIGN.md](../DESIGN.md)) |
| Как выглядит текст ответа, таблицы, код | `src/app/globals.css`, классы `.doc …` |
| Шапка блока кода, имя языка | `src/lib/markdown.ts`, `LANG_NAMES` и `renderer.code` |
| Что ищет поиск | `src/lib/materials.ts` → `getSearchIndex`, ранжирование — `src/components/search.tsx` → `rank` |
