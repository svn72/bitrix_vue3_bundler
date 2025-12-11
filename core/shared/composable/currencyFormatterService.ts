interface IFormatter {
    formatCurrency: (val: unknown) => string
}

const useCurrencyFormatter = (locale: string = 'ru-RU', currency: string = 'RUB'): IFormatter => {
    const formatterWithFraction = new Intl.NumberFormat(
        locale,
        {
            style: "currency",
            currency: currency,
            maximumFractionDigits: 2,
            minimumFractionDigits: 2,
        }
    );

    const formatterWithoutFraction = new Intl.NumberFormat(
        locale,
        {
            style: "currency",
            currency: currency,
            maximumFractionDigits: 0,
            minimumFractionDigits: 0,
        }
    );

    const formatCurrency = (val: unknown): string => {
        const numericValue: number = Number(val);

        if (val === null || numericValue !== numericValue) {
            return ''
        }

        return numericValue % 1 === 0
            ? formatterWithoutFraction.format(numericValue)
            : formatterWithFraction.format(numericValue);
    }

    return {
        formatCurrency
    }
}

export {
    useCurrencyFormatter
}