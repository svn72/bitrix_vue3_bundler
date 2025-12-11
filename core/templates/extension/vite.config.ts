import {defineConfig} from 'rolldown-vite'
import currentPackageJson from "./package.json";
import vue from '@vitejs/plugin-vue'
import {resolve} from 'path';
import {getBasePath} from '../core/config/extension-path';
import {extractGlobals} from '../core/config/extract-globals'

const rootName = '{{VENDOR_NAME}}';
const namespace = '{{VENDOR_PASCAL}}.{{EXTENSION_PASCAL}}';
const globals = extractGlobals(
    rootName,
    currentPackageJson.hasOwnProperty('dependencies')
        ? Object.keys(currentPackageJson.dependencies)
        : [],
    {}
);

// region config environment
const isProd = process.env.NODE_ENV === 'production';
const externals = Object.keys(globals);

const rootPath = resolve(__dirname);
const outDir = 'dist';
// endregion

export default defineConfig({
    base: getBasePath(rootPath, outDir),
    root: rootPath,
    plugins: [
        vue(),
    ],
    build: {
        target: 'baseline-widely-available',
        outDir: outDir,
        emptyOutDir: true,
        minify: isProd ? 'terser' : false,
        copyPublicDir: false,
        cssCodeSplit: false,
        cssMinify: isProd ? 'esbuild' : false,
        sourcemap: false,
        lib: {
            entry: resolve(__dirname, './src/main.ts'),
            name: namespace,
            fileName: () => `bundle.js`,
            cssFileName: `bundle`,
            formats: ['iife'],
        },
        rolldownOptions: {
            external: externals,
            output: {
                format: "iife",
                globals: globals,
                generatedCode: {
                    symbols: true,
                    preset: "es2015",
                },
                exports: 'named',
                hoistTransitiveImports: false,
                extend: true,
                name: namespace,
            }
        },
        terserOptions: {
            compress: {
                drop_console: isProd ? ['log', 'info', 'debug'] : false,
            },
        },
        assetsDir: './assets',
    },
    resolve: {
        alias: {
            '@shared': resolve(__dirname, '../core/shared'),
            '@shared/*': resolve(__dirname, '../core/shared/*'),
        },
    },
});
