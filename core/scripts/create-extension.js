#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
const packageJsonPath = path.join(process.cwd(), 'package.json');
const packageJson = require(packageJsonPath);

// Конфигурация
const VENDOR_NAME = packageJson.name; // Единый vendor для всех расширений
const VENDOR_PASCAL = toPascalCase(packageJson.name); // PascalCase для namespace


const extensionName = process.argv[2];
if (!extensionName) {
    console.error('Usage: npm run create:extension <extension_name>');
    process.exit(1);
}

// Преобразование имен
function toPascalCase(str) {
    return str.replace(/(^\w|_\w)/g, (match) =>
        match.replace('_', '').toUpperCase()
    );
}

const extensionPascal = toPascalCase(extensionName);
const namespace = `${VENDOR_PASCAL}.${extensionPascal}`;

// Пути - теперь корень в local/js/<vendor_name>
const templateDir = path.join(__dirname, '../templates/extension');
const workspaceRoot = path.join(__dirname, `../..`);
const targetDir = path.join(workspaceRoot, extensionName);

// Создание директорий
function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

// Копирование шаблона с заменой переменных
function copyTemplate(src, dest, variables) {
    if (fs.statSync(src).isDirectory()) {
        ensureDir(dest);
        fs.readdirSync(src).forEach(item => {
            copyTemplate(
                path.join(src, item),
                path.join(dest, item),
                variables
            );
        });
    } else {
        let content = fs.readFileSync(src, 'utf8');

        // Замена переменных
        Object.keys(variables).forEach(key => {
            content = content.replace(new RegExp(`{{${key}}}`, 'g'), variables[key]);
        });

        ensureDir(path.dirname(dest));
        fs.writeFileSync(dest, content);
    }
}

// Переменные для шаблона
const variables = {
    VENDOR_NAME: VENDOR_NAME,
    VENDOR_PASCAL: VENDOR_PASCAL,
    EXTENSION_NAME: extensionName,
    EXTENSION_PASCAL: extensionPascal,
    NAMESPACE: namespace
};

// Основной процесс
try {
    console.log(`🚀 Creating extension: ${extensionName}`);

    if (fs.existsSync(targetDir)) {
        console.error(`❌ Extension ${extensionName} already exists`);
        process.exit(1);
    }

    copyTemplate(templateDir, targetDir, variables);
    // region Модификация корневого package.json
    // Добавить запись в workspaces
    if (!packageJson.hasOwnProperty('workspaces')) {
        packageJson.workspaces = [];
    }
    packageJson.workspaces.push(`./${extensionName}`);
    // Добавить workspace в зависимости
    if (!packageJson.hasOwnProperty('dependencies')) {
        packageJson.dependencies = {};
    }
    packageJson.dependencies[`@${VENDOR_NAME}/${extensionName}`] = `./${extensionName}`;
    fs.writeFileSync(
        packageJsonPath,
        JSON.stringify(packageJson, null, 2)
    );
    // endregion
    console.log(`✅ Extension created: ${targetDir}`);
    console.log(`📁 Namespace: ${namespace}`);
    console.log(`💡 Run: "npm i" for make correct symlink to "@${VENDOR_NAME}/${extensionName}" in "node_modules"`);
    console.log(`💡 Run: npm run dev -w ${extensionName}`);

} catch (error) {
    console.error('❌ Error creating extension:', error);
    process.exit(1);
}