/**
 * Вычисление формы согласно формуле
 * @see http://docs.translatehouse.org/projects/localization-guide/en/latest/l10n/pluralforms.html
 *
 * ex: plural(['яблоко', 'яблока', 'яблок'], n);
 *   n = 1 - яблоко
 *   n = 2 - яблока
 *   n = 5 - яблок
 *
 * @param forms кортеж форм слова
 * @param n число
 **/
const plural = (forms: [string, string, string], n: number): string => {
    let idx;
    if (n % 10 === 1 && n % 100 !== 11) {
        idx = 0; // one
    } else if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) {
        idx = 1; // few
    } else {
        idx = 2; // many
    }
    return forms[idx] || '';
}

export {
    plural,
}