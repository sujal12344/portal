export const capitalize = <T extends string>(str: T): Capitalize<T> =>
    (str.charAt(0).toUpperCase() + str.slice(1)) as any;

export const split = <S extends string, D extends string>(str: S, delimiter: D): Split<S, D> =>
    str.split(delimiter) as any;

//export const join = <S extends string[], G extends string>(str: S, glue: G): Join<S, G> => str.join(glue) as any;

export const camelCase = <T extends string>(str: T): ToCamelCase<T> =>
    str
        .trim()
        .split(/[-_\s]+/)
        .map((chunk, i, arr) => {
            if (arr.length === 1) {
                return chunk.toLowerCase();
            } else if (i === 0) {
                return chunk.toLowerCase();
            } else {
                return capitalize(chunk.toLowerCase());
            }
        })
        .join('') as any;

export const singularize = (str: string | undefined, withE?: boolean): string => {
    if (!str) return '';

    if (withE && str.endsWith('es')) {
        return str.slice(0, -2);
    } else if (str.endsWith("'s") || str.endsWith('s')) {
        return str.slice(0, -1);
    } else {
        return str;
    }
};

export const pluralize = (str: string, withquotes: boolean = false): string => {
    const regex = /[!@#$%^&*(),.?":{}|<>]$/;
    let newString = str;

    const addSWithCase = (base: string, suffix: string) => {
        const lastChar = base.slice(-1);
        return lastChar === lastChar.toUpperCase()
            ? `${base}${suffix.toUpperCase()}`
            : `${base}${suffix.toLowerCase()}`;
    };

    if (regex.test(str)) {
        if (withquotes) {
            newString = `${str.slice(0, -1)}'` + addSWithCase('', 's') + str.slice(-1);
        } else {
            newString = addSWithCase(str.slice(0, -1), 's') + str.slice(-1);
        }
    } else {
        if (!str.endsWith('s') && withquotes) {
            newString = `${str}'` + addSWithCase('', 's');
        } else if (!str.endsWith('s')) {
            newString = addSWithCase(str, 's');
        } else {
            newString = str;
        }
    }

    return newString;
};
