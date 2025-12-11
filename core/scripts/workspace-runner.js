import { execSync } from 'node:child_process';
import fs from 'fs';
import path from 'path';

function runWorkspaceCommand() {
    const command = process.argv[2];
    const args = process.argv.slice(3);

    if (!command) {
        console.error('❌ Пожалуйста, укажите команду:');
        console.log('npm run ws <command> [workspace1 workspace2 ...]');
        process.exit(1);
    }

    try {
        // Читаем package.json для получения workspaces
        const packageJsonPath = path.join(process.cwd(), 'package.json');
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

        if (!packageJson.workspaces || packageJson.workspaces.length === 0) {
            console.error('❌ Workspaces не настроены в package.json');
            process.exit(1);
        }

        // Получаем список всех workspace
        let allWorkspaces = [];
        packageJson.workspaces.forEach(pattern => {
            if (pattern.endsWith('/*')) {
                const baseDir = pattern.replace('/*', '');
                const dirPath = path.join(process.cwd(), baseDir);
                if (fs.existsSync(dirPath)) {
                    const dirs = fs.readdirSync(dirPath, { withFileTypes: true })
                        .filter(dirent => dirent.isDirectory())
                        .map(dirent => path.join(baseDir, dirent.name));
                    allWorkspaces.push(...dirs);
                }
            } else {
                allWorkspaces.push(pattern);
            }
        });

        // Фильтруем workspace по переданным именам (все аргументы после команды)
        let workspacesToRun = allWorkspaces;
        if (args.length > 0) {
            workspacesToRun = allWorkspaces.filter(ws => {
                const wsName = ws.replace('./', '');
                return args.includes(wsName);
            });
        }

        if (workspacesToRun.length === 0) {
            console.error('❌ Не найдено workspace для выполнения');
            process.exit(1);
        }

        // Формируем команды для concurrently
        const commands = workspacesToRun.map((ws) => {
            const wsName = ws.replace('./', '');
            return `"npm run ${command} --workspace=${wsName}"`;
        });

        const names = workspacesToRun.map((ws) => ws.replace('./', '')).join(',');

        const concurrentlyParams = [
            '--kill-others-on-fail',
            '--handle-input',
            '--prefix "[{name}]"',
            `--names "${names}"`
        ];

        const concurrentlyCommand = `concurrently ${concurrentlyParams.join(' ')} ${commands.join(' ')}`;

        console.log(`🚀 Запуск команды "${command}" для workspace:`);
        workspacesToRun.forEach(ws => console.log(`   📁 ${ws}`));
        console.log(`\nВыполняется: ${concurrentlyCommand}\n`);
        console.log('💡 Нажмите Ctrl+C для остановки всех процессов\n');

        // Обработчик для graceful shutdown
        process.on('SIGINT', () => {
            console.log('\n🛑 Получен SIGINT, останавливаем все процессы...');
            process.exit(0);
        });

        // Выполняем команду
        execSync(concurrentlyCommand, { stdio: 'inherit' });

    } catch (error) {
        if (error.signal === 'SIGINT') {
            console.log('\n🛑 Процессы остановлены');
            process.exit(0);
        } else {
            console.error('❌ Ошибка при выполнении команды:', error.message);
            process.exit(1);
        }
    }
}

runWorkspaceCommand();