# Руководство разработчика Кубомира

## Требования и запуск

- Node.js 20 или новее.
- Three.js 0.160.0 загружается как classic script с CDN.
- Браузерный рантайм использует native ES modules. Сборщик и bundle step отсутствуют.
- Для локального запуска используйте HTTP static server из корня репозитория:

```bash
npm ci
python3 -m http.server 8000
```

Откройте `http://localhost:8000`. Не запускайте страницу через `file://`: браузер должен разрешить относительные ESM imports и static assets через HTTP.

## Архитектурные границы

`src/main.js` — composition root. Он создаёт общее состояние, последовательно устанавливает Content V8 и Adventure V9, после чего импортирует core runtime.

- `src/core/` — runtime composition, save/load orchestration, frame loop и совместимые публичные адаптеры.
- `src/core/persistence.js` — проверка v11 payload/CRC32, резервные копии, IndexedDB и сериализованная очередь сохранений.
- `src/content/` — числовые ID, каталоги и V8 installers/migrations.
- `src/systems/adventure/` — Adventure V9: equipment, dungeon, event, exploration и persistence правила.
- `src/systems/quests.js` — базовые сюжетные/деревенские задания, их прогресс и сериализация состояния; интерфейс журнала остаётся в `src/ui/quest-journal.js`.
- `src/world/` — noise, deterministic chunk generation, structures, chunk storage и fluids. Модули мира не должны зависеть от Three.js или UI.
- `src/rendering/` и `src/audio/` — графические и звуковые ресурсы, которые получают игровые зависимости через factories.
- `src/gameplay/` — player physics/survival, inventory, interactions и fishing.
- `src/entities/` — mob/boss/villager lifecycle и projectile/TNT ownership.
- `src/ui/` — HUD, inventory screens, recipe book, input, quest journal и trading screens.

Новые feature-модули должны экспортировать фабрики, принимать минимальный контекст через DI и не импортировать локальные переменные координатора. Межмодульные действия передавайте через методы и callbacks. Сохраняйте UI DOM IDs и CSS classes, если существующий HTML/CSS использует их как контракт.

## Совместимость данных

- Release остаётся `12.5.0`, если отдельная задача явно не меняет версию продукта.
- `SAVE_SCHEMA = 11` — текущая схема сохранений. Архитектурный рефакторинг не повышает её.
- Числовые block/item/texture IDs — persisted data; никогда не перенумеровывайте существующие ID. Новые значения только добавлять.
- Изменения старых save payloads проводите через явные migration maps. Существующие V8/V9 installer facade contracts должны сохраняться.
- Не сериализуйте временные runtime objects (meshes, fishing bobber, projectiles) в save.

## Тестирование

```bash
npm ci
npm run test:unit
npx playwright install chromium
npm run test:browser
npm run test:all
```

`npm run test:unit` выполняет ESM syntax checks, Node regression scenarios, test-hygiene checks и static project audit. `npm run test:browser` выполняет поведенческие проверки Chromium через Playwright. `npm run test:all` — обязательный локальный/PR gate.

Перед отправкой изменения:

1. Запустите узкие regression/browser tests для изменённого модуля.
2. Запустите `npm run test:all`.
3. Убедитесь, что game smoke проходит до состояния `play`, а save-schema/IDs не изменились.
4. Проверьте проектный аудит и относительные ESM imports.
5. Не удаляйте/не ослабляйте тест только для получения зелёного CI.

## Детерминированная генерация и golden hashes

Fixture: `tests/fixtures/world-generation.v12.5.0.json`.

В fixture зафиксированы 36 SHA-256 кейсов по исходному генератору commit `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb`: три seed, четыре измерения и три координаты чанков. Canonical payload включает blocks, top, lights и отсортированные chunk-local tiles/crops/flows.

- Не обновляйте golden fixture автоматически при изменениях генератора.
- Если изменение мира намеренное, сначала объясните изменение генерации, проверьте все четыре измерения и только затем запускайте `npm run capture:baseline` в отдельной осознанной задаче.
- При обновлении fixture сохраните исходный commit для сравнения, версию алгоритма, размер кейсов и воспроизводимый JSON payload. Review должен показывать, почему изменились конкретные SHA-256 значения.
- Изменения, не связанные с генерацией мира, обязаны оставить все 36 hashes без изменений.

## GitHub Actions и Pages

Pull-request/push quality gate: workflow `.github/workflows/ci.yml`, команда `npm run test:all`.

GitHub Pages workflow `.github/workflows/pages.yml` запускает тот же gate, затем формирует статический артефакт из `index.html`, `src/` и `assets/`. На pull request выполняются quality gate, configure-pages и сборка/загрузка артефакта, но deploy job пропускается. Реальная публикация разрешена только для push или ручного запуска на `main`. Каталоги тестов, документации и `node_modules` в deployed site не копируются. Pages deploy выполняется только после успешного build job.

## Диагностика

`window.KubomirStartupAudit.snapshot()` используется smoke-тестом и сообщает готовность, число spawn chunks, наличие центрального mesh, состояние WebGL context и read-only каталог зарегистрированных mobs/bosses/models. `KubomirCoreState` и `KubomirBootstrapAudit` также остаются read-only диагностическими поверхностями. Временный `KubomirTestAPI` и `test-api=1` режим удалены; browser tests импортируют feature factories напрямую и создают изолированные fixtures.

`tests/regression/test-no-source-scraping.cjs` запрещает regression tests читать или извлекать код из `src/core/game.js`. Тесты должны проверять наблюдаемое поведение или импортировать feature modules напрямую.

## Оставшаяся работа по core coordinator

`src/core/game.js` уже не владеет извлечёнными генерацией мира, atlas/icons, chunk meshing, audio, основными player/inventory/interactions factories, mob/projectile lifecycle, persistence queue или UI/input implementation. Однако это всё ещё крупная integration closure: на финальной проверке было около 4 449 строк и 278 локальных function declarations. Часть tightly-coupled quest/world-action/update/render glue и domain callbacks пока остаётся здесь. Не считайте файл тонким coordinator; дальнейшее извлечение должно идти отдельными feature-slices с тестами поведения и неизменностью save/ID контрактов.
