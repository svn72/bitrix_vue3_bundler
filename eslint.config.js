import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import globals from "globals"

export default defineConfigWithVueTs(
    pluginVue.configs['flat/strongly-recommended'],
    vueTsConfigs.recommendedTypeChecked,
    {
        ignores: [
            "node_modules",
            "dist",
            "core/templates",
        ]
    },
    {
        languageOptions: {
            globals: {
                ...globals.browser,
            },
        }
    },
    {
        rules: {
            // обязательная типизация возвращаемых значений функций
            '@typescript-eslint/explicit-function-return-type': 'error',
            // обязательно типы импортируемых функций
            '@typescript-eslint/explicit-module-boundary-types': 'error',
            // типы для props-ов
            'vue/require-prop-types': 'error',
            // Обязательное значение по умолчанию для не required props-ов
            'vue/require-default-prop': 'error',
            // Разрешит до 3-х аттрибутов в одну строку, для размещения в шаблонах компактнее
            "vue/max-attributes-per-line": ["error", {
                "singleline": {
                    "max": 3
                },
                "multiline": {
                    "max": 1
                }
            }]
        }
    }
)