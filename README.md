# Vue 3 + TypeScript + Vite для Bitrix

[MIT license](./LICENSE)

Сборщик Vue 3 приложений для использования
как [js extension](https://dev.1c-bitrix.ru/learning/course/index.php?COURSE_ID=43&LESSON_ID=11981) в
Bitrix-Framework.  
Разработан как альтернатива [@bitrix/cli](https://github.com/bitrix-tools/cli) для более привычной работы с
одно-файловыми компонентами Vue.

## Оглавление
- [Установка](#установка)
- [Использование](#использование)
   - [Команды для разработки](#команды-для-разработки)
- [Примеры использования](#примеры-использования-в-проекте)
  - [Подключение на странице](#подключение-на-странице)
  - [Добавление зависимостей](#добавление-зависимостей)
  - [Примеры работы с изображениями](#примеры-работы-с-изображениями-в-шаблонах-vue-компонентов)
  - [Пример инициализации поверх существующей верстки](#пример-инициализации-поверх-существующей-верстки)

## Установка

1. Скопировать файлы репозитория в директорию нового экстеншена `local/js/<vendor_name>` (**в snake_case**). Для сборщика нужно использовать отдельный `vendor_name`, размещение в существующий может привести к неработоспособности служебных скриптов. 
2. Задать `name` в корневом `./package.json` соответствующий `vendor_name` **в snake_case**
3. Включить нужную версию node/npm `nvm use` (или `nvm install` если не установлена)
4. Установить зависимости `npm install`

## Использование

Создание нового экстеншена происходит командой `npm run create:extension extension_name` (имя экстеншена обязательно **в snake_case**).  
После создания экстеншена стоит запустить повторную установку `npm i` для создания корректных симлинков в `node_modules`.  
Сборщик работает на базе [npm workspaces](https://docs.npmjs.com/cli/v10/using-npm/workspaces), все базовые зависимости находятся в корневом `node_modules`. 
Созданный экстеншен будет доступен по полному `namespace` в PascalCase (e.g: `<vendor_name>/<extension_name>` => `VendorName.ExtensionName.<...>`).  
"Точка входа" для сборки экстеншена - `<vendor_name>/<extension_name>/src/main.ts`.  

### Команды для разработки

- Сборка с обновлением в реальном времени (для локальной разработки): 
   - все экстеншены сразу `npm run dev`
   - несколько конкретных экстеншенов `npm run dev ext1 ext2` (работает через `concurrently`)
   - конкретный экстеншен `npm run dev -w ext1` или `npm run dev --workspace=ext1`
  
Для остальных команд можно использовать стандартный проброс `workspace` через `-w ext` или `--workspace=ext`.  
Без указания `workspace` команда будет выполнена для всех экстеншенов по очереди.

- Сборка в dev режиме без слежения (для удаленных проектов) `npm run build`
- Сборка в prod режиме (для отправки в коммит на проектах без сборки в CI) `npm run prod`
- Проверка eslint/tslint `npm run lint`
- Исправить форматирование (eslint) `npm run lint:fix`

## Примеры использования в проекте

### Подключение на странице

- экстеншен  `vendor.ext`
- из экстеншена экспортируется `export {Component}`

Инициализация в шаблоне компонента

```js
BX.loadExt('vendor.ext').then(() => {
    BX.Vue3.BitrixVue
        .createApp(Vendor.Ext.Component)
        .mount('#target-dom-node')
})
```

При необходимости задать набор стартовых свойств можно использовать стандартный проброс

```
  BX.loadExt('vendor.ext').then(() => {
    const rootPropsObject = <?= Json::encode($arResult['DATA']) ?>;
    BX.Vue3.BitrixVue
      .createApp(Vendor.Ext.Component, rootPropsObject)
      .mount('#target-dom-node')
  })
```

### Добавление зависимостей

#### **Если нужно добавить зависимость из этого же `vendor_name`:**
1. Добавить в `<vendor_name>/<ext>/config.php` нужный экстеншен
2. Добавить в `<vendor_name>/<ext>/package.json` в раздел `dependencies`  
   ```json
   {
     "dependencies": {
       "@vendor_name/another_ext" : "../another_ext"
     }
   }
   ```
3. В коде можно использовать прямой импорт:
   ```ts
   import {ExportedFunction} from "@vendor_name/another_ext"
   ```

#### **Если нужно добавить зависимость из другого `vendor_name`:**
1. Добавить в `<vendor_name>/<ext>/config.php` нужный экстеншен
2. Добавить в `<vendor_name>/<ext>/vite.config.ts` в вызов `dependencies`
   ```ts
   const globals = extractGlobals(
     // first arg,
     // second arg,
     {
       'another_vendor_name.ext': 'Ext.Export.Path'
     }
   );
   ```
3. В коде можно использовать прямой импорт:
   ```ts
   //@ts-except-error импорт из другого экстеншена
   import {ExportedFunction} from "another_vendor_name.ext"
   ```

   > [!WARNING]  
   > Если экстеншен содержит экспорт в глобальную область (просто бибилиотека, например fancybox/splide/swiper добавленная без сборки), то нужно задекларировать его в переменную `externals`
   > ```ts
   > const externals = Object.keys(globals);
   > externals.push('Fancybox')
   > ```
   > Добавлять при этом в globals и импортировать в коде - не обязательно

#### **Добавление общих зависимостей в рамках текущего `vendor_name`:**

В сборщике присутствует alias `@shared` направленный в директорию `<vendor_name>/core/shared`  
Все присутствующие там компоненты, сервисы и типы можно получить прямым импортом
```ts
import type {SomeType} from "@shared/types/SomeType"; // SomeType.d.ts
import {Component} from "@shared/components/Component.vue";
import {useCurrencyFormatter} from "@shared/composable/currencyFormatterService"
```

> [!NOTICE]  
> Для корркетных подсказок в PhpStorm (и, возможно в других редакторах) нужно чтобы проект был открыт по абсолютному пути.  
> Установку зависимостей из терминала лучше тоже выполнять по абсолютному пути.  
> Наличие симлинков может привести к некорректному поведению в редакторе

### Примеры работы с изображениями в шаблонах vue компонентов

Для работы с изображениями можно использовать несколько подходов:

1. Вставка содержимого файла в шаблон (например для .svg, чтобы была возможность добавления эффектов для hover/focus в css)
   ```vue
   <script>
   import image from '../images/image.svg?raw' 
   </script>
   <template>
      <div v-html="image"></div>
   </template>
   ```
   ```js
   //output js
   var image = "<svg ....></svg>"
   vue.CreateElementVNode('div', {innerHTML: image}, ...)
   //...
   ```
   ```html
   <!-- output html -->
   <div><svg ...></svg></div>
   ```
2. Инлайн вставка как base64 (стандартный вариант обработки, подходит например для небольших иконок, т.к. они попадут в js/css бандл)
   ```vue
   <script>
   import image from '../image.png?no-inline'
   </script>
   <template>
    <img :src="image">
   </template>
   <style>
    .some_selector { background-image: url(../image.png)}
    .some_selector2 { background-image: url(../image2.png?inline)}
   </style>
   ```
   ```css
   /** output css */
   .some_selector { background-image: url(data:image/png;base64,...)}
   .some_selector2 { background-image: url(data:image/png;base64,...)}
   ```
   ```js
   /** output js */
   createElementVNode('img', {src: 'data:image/png;base64,...'})
   ```
3. Подключение как отдельный ресурс (оптимальный подход для использования в css и шаблонах больших изображений)
   ```vue
   <script>
   import image from '../image.png?no-inline'
   </script>
   <template>
      <img :src="image" alt="">
   </template>
   <style>
   .some_selector { background-image: url('../image.png?no-inline')}
   </style>
   ```
   ```js
   //output js
   var image = "/local/js/<vendor>/<extension>/dist/image.png"
   createElementVNode('img', {src: image})
   ```
   ```html
   <!-- output html -->
   <img src="/local/js/<vendor>/<extension>/dist/image.png">
   ```
   ```css
   /** output css */
   .some_selector { background-image: url(/local/js/<vendor>/<extension>/dist/image.png) }
   ```

### Пример инициализации поверх существующей верстки

Если есть необходимость объединить несколько вызовов компонентов общим сервисом или связанными данными 
без использования общего vuex/pinia store, и при этом "пре-рендер" ближайшего общего родительского блока должен быть 
выполнен бэкэндом (например, требования по СЕО или микроразметке), то можно поступить следующим образом:
1. В нужном шаблоне инициализировать пустое Vue-приложение на DOM-модели
2. Объявить локальное использование компонентов
3. Разметить в верстке необходимые компоненты
4. При необходимости использования provide/inject добавить функцию инициализации контекста

```ts
import type { App } from 'vue';
import {SomeController} from '../SomeController';

export function initSomeAppProvideContext(app: App, ctxProps: any) {
    const ctx = SomeController(ctxProps)
    app.provide('someResult', ctx.someResult);
    return ctx;
}
```
```html
<!-- Вызов в шаблоне компонента -->
<div id="app">
  <!-- pre-rendered html -->
  <div is="vue:NestedComponent">
    <!-- pre-rendered component html -->
  </div>
  <!-- Если для конкретного вложенного блока пре-рендер не критичен и нет требований по прохождению разметки валидатором -->
  <another-nested-component :another-property="rootProperties.property"></another-nested-component>
</div>
<script>
  BX.ready(() => {
    const SomeApp = BX.Vue3.BitrixVue
        .createApp({}, rootProperties)
    VendorName.ExtensionName.initSomeAppProvideContext(SomeApp, inputProperties);
    
    SomeApp
      .component('NestedComponent', VendorName.ExtensionName.NestedComponent)
      .component('AnotherNestedComponent', VendorName.ExtensionName.AnotherNestedComponent)
      .mount('#app')
  })
</script>
```