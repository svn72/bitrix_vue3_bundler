import {bitrixGlobals} from "./bitrix-globals";

type KeyValueObject = {
    [index: string]: string
}

const toPascalCase = (str: string): string => {
    return str.replace(/(^\w|_\w)/g, (match) =>
        match.replace('_', '').toUpperCase()
    );
}

const extractGlobals = (
    rootName: string,
    dependencies: string[] = [],
    additionalGlobals:  KeyValueObject = {}
): KeyValueObject => {
    const globals = {
        ...bitrixGlobals,
        ...additionalGlobals,
    }

    try {
        if (dependencies.length > 0) {
            dependencies.forEach((dep) => {
                if (dep.startsWith(`@${rootName}/`)) {
                    const depName = dep.replace(`@${rootName}/`, '');
                    globals[dep] = `${toPascalCase(rootName)}.${toPascalCase(depName)}`;
                }
            });
        }
    } catch (e) {
        // ignore
    }

    return globals;
}

export {extractGlobals}