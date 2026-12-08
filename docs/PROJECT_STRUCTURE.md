# Структура исходного проекта

## Назначение каталогов

- `src/world/` — seed-шум, генерация четырёх измерений, детерминированные структуры, chunk storage и жидкости; без зависимости от Three.js.
- `src/core/` — состояние, совместимый API ядра, persistence queue (CRC32/backup/IndexedDB) и runtime coordinator. `core/game.js` пока также содержит тесно связанные игровые integration routines; это не тонкий композиционный файл.
- `src/main.js` — native ESM composition root и упорядоченный bootstrap.
- `src/content/core-registry.js` — базовые ID блоков, предметов и текстур. Числовые значения сохраняются как долговременный формат данных.
- `src/content/catalog.js` — неизменяемые каталоги контента; `src/content/expansion/` — установка V8, миграции инвентарных ID и UI атласа.
- `src/gameplay/` — player physics and survival, inventory/crafting/equipment, world interactions, experience/levels, potions and achievement tracking.
- `src/entities/` — mob roster/AI routing, boss encounters, villager lifecycle and projectile GPU-resource ownership.
- `src/systems/adventure/` — Adventure V9: оборудование и боевые расчёты, подземелья, мировые события, исследование и сохранение состояния.
- `src/systems/quests.js` — базовая сюжетная и деревенская прогрессия: определения заданий, загрузка/снимок состояния, цепочки наград и сдача предметов. UI журнала остаётся в `src/ui/quest-journal.js`.
- `src/gameplay/progression.js` — опыт, уровни, применение зелий и достижения; взаимодействие с Adventure и интерфейсом идёт через callbacks.
- `assets/styles/` — таблицы стилей интерфейса.
- `assets/reference/` — визуальные референсы, не загружаемые игровым рантаймом.
- `tests/regression/` — тесты поведения, интеграции, генерации и совместимости сохранений.
- `tests/tools/` — вспомогательные диагностические скрипты и проверка структуры проекта.
- `docs/reports/` — JSON-отчёты тестов и статические аудиты.

## Порядок загрузки браузерных модулей

`index.html` загружает Three.js 0.160.0 как classic CDN script, затем ровно один локальный entrypoint: `<script type="module" src="./src/main.js">`.

1. `src/main.js` создаёт общий контекст через `core/state.js` и compatibility boundary через `core/extension-api.js`.
2. Bootstrap импортирует `content/expansion/index.js`. Этот модуль устанавливает прежний контракт `KubomirV8.install(api)`; каталоги, миграции и UI атласа размещены в отдельных файлах.
3. После контента импортируется `systems/adventure/index.js`; он сохраняет прежний контракт `KubomirV9.install(api)` и подключает feature-модули оборудования, подземелий, событий, исследования и сохранений.
4. Только затем импортируется `core/game.js`; его адаптеры устанавливают V8/V9, а экспорт `startGame()` запускает загрузку сохранения и игровой цикл.

Все локальные файлы загружаются как native ES modules без сборщика. Порядок импортов проверяется browser smoke-тестом и `tests/tools/audit-project.cjs`. В runtime доступны только read-only диагностические снимки `KubomirCoreState`, `KubomirBootstrapAudit` и `KubomirStartupAudit`; временный `KubomirTestAPI` удалён. Node-инструменты и regression scripts используют расширение `.cjs` и остаются CommonJS.

## Рендеринг и звук

- `rendering/atlas.js` генерирует тот же 32×32 atlas с сохранением tile indices, прозрачности и average colors.
- `rendering/icons.js` владеет кэшем иконок блоков/предметов, alias resolution и audit всех зарегистрированных изображений.
- `rendering/scene.js` создаёт Three.js scene/cameras и chunk mesher. Ключевые настройки контекста и device-aware pixel ratio закреплены в `getRendererSettings`.
- `rendering/hand.js` владеет первой/второй рукой и mapping held-item transforms.
- `rendering/block-geometry.js` содержит общие объёмы частичных блоков для рендера, raycast, иконок и физики.
- `audio/audio.js` владеет Web Audio buses, SFX, music loop, ambience и weather audio. Инициализация lazy и idempotent.
- World generation не импортирует rendering; связь идёт через chunk-mesher callbacks.

## Мир и детерминированная генерация

- `world/noise.js` содержит seeded noise и hash primitives; integer coercions, константы и порядок операций являются частью детерминизма.
- `world/generation.js` создаёт `World` factory и владеет terrain/biome generation и dimension chunk generation.
- `world/structures.js` владеет детерминированными планами деревень, шахт, руин и размещением структур в чанках.
- `world/chunks.js` владеет chunk keys, хранением, чтением/записью блоков, соседними dirty marks и raycast.
- `world/fluids.js` владеет flow state, source-linked collection и бюджетом симуляции.
- Все 36 золотых chunk hashes должны совпадать до и после любых изменений этих модулей.

## Границы ответственности

- `content/core-registry.js` содержит только базовые таблицы ID. Не перенумеровывать и не переиспользовать занятые ID.
- `content/expansion/migrations.js` переводит только stack item IDs в старых сохранениях. Не менять миграции без отдельных фикстур и проверок.
- `systems/adventure/dungeons.js` владеет данными 12 архетипов, выбором мест и строительством комплексов. Детерминированный алгоритм и legacy-поддержка сериализации должны сохраняться.
- `systems/adventure/persistence.js` владеет Adventure snapshot/load, включая сохранение старых комплексов как `*:legacy`.
- `systems/quests.js` владеет базовым прогрессом сюжетных и деревенских заданий; runtime side effects (инвентарь, опыт, сообщения и звук) передаются через callbacks.
- Feature-модули получают зависимости через явный context и не импортируют координатор ядра.

## Правила размещения новых файлов

1. Новые определения блоков, предметов, рецептов и биомов размещать в `src/content/`.
2. Самостоятельные игровые механики размещать в `src/systems/<feature>/`, если они не являются фундаментальной частью движка.
3. Изменения базового игрового цикла, физики, чанков и рендера выносить из координатора постепенно, сохраняя проверяемые контракты.
4. Тесты хранить в `tests/regression/` или `tests/tools/`, отчёты — в `docs/reports/`.
5. Любой локальный ESM-модуль должен иметь относительные пути и работать при публикации GitHub Pages в подкаталоге репозитория.

## Проверка проекта

```bash
node tests/run-all.cjs
```

Команда запускает синтаксические проверки ESM-модулей, Node regression scenarios и аудит структуры проекта. Полный `npm run test:all` дополнительно запускает Chromium browser tests.

## Каталог и визуальные ресурсы

- `creativeCategoryMatches()` — единый фильтр вкладок творческого каталога.
- `mkIcon()` → `iconURL()` → `iconFor()` — общий путь получения иконок для меню, слотов и предметов.
- Предмет с `items[id].placeBlock` должен использовать `blockIcon(placeBlock)`, чтобы отображать видимый блок-эквивалент.
- `partBoxes()` хранит многосоставные формы функциональных станций. Эти же объёмы используются геометрией блока, иконкой и физическим взаимодействием.
- Runtime-аудит этих путей находится в `tests/regression/test-runtime-mechanics.cjs`.

## Игрок и сущности

- `gameplay/player.js` — коллизии и перемещение, jump buffer/coyote time, щит/броня и обработка урона, еда и survival timers (голод, регенерация, воздух и environmental damage), сброс vitals при возрождении; UI, выпадение вещей и точка возрождения остаются callbacks/оркестрацией координатора.
- `gameplay/inventory.js` — стекование, списание, атомарное создание рецептов, прочность и броня. Живые массивы инвентаря/экипировки передаются извне, поэтому формат сохранений не принадлежит модулю.
- `gameplay/interactions.js` — парные кровати и точка возрождения, операции ведра, размещение блоков и активация порталов через world/fluid/UI callbacks.
- `gameplay/fishing.js` — заброс и движение поплавка, время ожидания/поклёвки, добыча, прочность удочки и освобождение визуальных ресурсов; камера, мир, инвентарь и эффекты поступают через DI.
- `entities/mobs.js`, `bosses.js`, `villagers.js` — реестры и lifecycle/update-routing для соответствующих групп существ.
- `entities/projectiles.js` — полёт стрел/жемчуга/огненных шаров, проверка попаданий, TNT fuse/gravity и lifecycle, а также безопасное освобождение mesh geometry/materials с защитой общих ресурсов.

## Интерфейс и ввод

- `src/ui/hud.js` — горячая панель, статусные шкалы, эффекты, индикатор рыбалки и сообщения. Состояние игрока и инвентаря поступает через getters, действия выбора слота — callbacks.
- `src/ui/inventory-screen.js` — рендеринг рюкзака/верстака/печи/сундука/креативного каталога, курсор стека, quick-move и визуальные операции сетки крафта.
- `src/ui/recipe-book.js` — построение книги рецептов и плавки, поиск и фильтрация строк.
- `src/ui/input.js` — keyboard, pointer lock/drag, mouse, touch joystick/buttons, wheel и Gamepad API; игровые действия поступают через DI callbacks.

- `src/ui/quest-journal.js` — рендеринг статусов, описаний и наград журнала заданий по injected Adventure state.
- `src/ui/trading-screen.js` — DOM строк обмена, disabled-состояния и обработчики стандартных/пользовательских торговых действий.
- `src/ui/catalog-filter.js` — общие правила фильтрации творческого каталога, используемые экраном инвентаря.

## Разработка и проверка

Каноническая инструкция для контрибьюторов находится в [docs/DEVELOPMENT.md](DEVELOPMENT.md). Она описывает границы модулей, правила неизменяемости ID/схемы сохранений, локальный запуск ESM без сборщика, проверки Playwright и политику обновления 36 SHA-256 golden cases.

## Оставшаяся граница core coordinator

Большинство устойчивых подсистем теперь принадлежат отдельным feature-модулям, но `src/core/game.js` остаётся крупной интеграционной closure: в текущем срезе около 4 449 строк и 278 локальных function declarations. В нём по-прежнему находятся некоторые игровые правила и stateful glue (например, часть quest/world-action flow и последовательность update/render). Это намеренно не объявляется завершённым извлечением в «тонкий coordinator». Дальнейшее сокращение следует проводить subsystem-by-subsystem с поведенческими тестами, не механическим перемещением функций.
