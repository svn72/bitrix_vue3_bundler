// region types
type ComponentAjaxRequestConfig = {
    mode: 'class' | 'ajax',
    method?: 'POST' | 'GET'
    data?: object | FormData,
    json?: object,
    navigation?: {
        page: number
    },
    signedParams?: string,
    analyticsLabel?: string | object,
}

type ModuleAjaxRequestConfig = {
    method: 'POST' | 'GET',
    data?: object | FormData,
    json?: object,
}

type RequestFunction = <T>(action: string, payload?: object | FormData) => Promise<T>;

interface IRequester {
    makeRequest: RequestFunction
}
// endregion

//region helpers
/**
 * Рекурсивно строит FormData из JavaScript объекта
 * @param formData - объект FormData для заполнения
 * @param data - данные для преобразования
 * @param parentKey - родительский ключ для вложенных объектов (используется в рекурсии)
 */
function buildFormData <T = Record<string, any>>(
    formData: FormData,
    data: T,
    parentKey?: string
): void {
    if (
        data &&
        typeof data === "object" &&
        !(data instanceof Date) &&
        !(data instanceof File) &&
        !(data instanceof Blob)
    ) {
        Object.keys(data as object).forEach((key) => {
            const value = (data as any)[key];
            buildFormData(
                formData,
                value,
                parentKey ? `${parentKey}[${key}]` : key
            );
        });
    } else {
        const value = data == null ? "" : data;
        // Используем non-null assertion, так как parentKey всегда определен при вызове извне
        formData.append(parentKey!, value as string | Blob | File);
    }
}
// endregion

const createFormData = <T = Record<string, any>>(data: T): FormData => {
    const formData = new FormData();
    buildFormData<T>(formData, data);
    return formData;
}

const ajaxComponentService = (component: string, config: ComponentAjaxRequestConfig): IRequester => {

    const makeRequest = <T>(action: string, payload?: object | FormData): Promise<T> => {
        return new Promise(
            (resolve: (value: T | PromiseLike<T>) => void, reject: (error: Error) => void) => {

                const params: ComponentAjaxRequestConfig = {
                    ...config
                };

                if (payload) {
                    params.data = payload
                }

                // @ts-expect-error вызов из глобальной области
                window.BX.ajax.runComponentAction(component, action, params)
                    .then(({data}: { data: T }): void => {
                        resolve(data)
                    })
                    .catch((response: { errors: { message: string; }[]; }) => {
                        reject(new Error(response.errors[0].message || 'Произошла ошибка'));
                    })
            }
        );
    }

    return {
        makeRequest,
    }
}

const ajaxModuleService = (module: string, config: ModuleAjaxRequestConfig): IRequester => {

    const makeRequest = <T>(action: string, payload?: object | FormData): Promise<T> => {
        return new Promise(
            (resolve: (value: T | PromiseLike<T>) => void, reject: (error: Error) => void) => {
                const params: ModuleAjaxRequestConfig = {
                    ...config
                };

                if (payload) {
                    params.data = payload
                }

                // @ts-expect-error вызов из глобальной области
                window.BX.ajax.runAction(`${module}.${action}`, params)
                    .then(({data}: { data: T }): void => {
                        resolve(data)
                    })
                    .catch((response: { errors: { message: string; }[]; }) => {
                        reject(new Error(response.errors[0].message || 'Произошла ошибка'));
                    })
            }
        );
    }

    return {
        makeRequest,
    }
}

export {
    ajaxComponentService,
    ajaxModuleService,
    createFormData,
}