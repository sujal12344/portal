import type { ParsedQs } from 'qs';

import BadRequestException from '../exceptions/BadRequestException';

interface FieldProps {
    type:
        | 'string'
        | 'string[]'
        | 'number'
        | 'number[]'
        | 'boolean'
        | 'object'
        | 'JSON'
        | ((field: ParsedQs[string]) => boolean);
    required?: true;
}

type ParseField<F extends FieldProps> = F['type'] extends 'string'
    ? string
    : F['type'] extends 'string[]'
      ? string[]
      : F['type'] extends 'number'
        ? number
        : F['type'] extends 'number[]'
          ? number[]
          : F['type'] extends 'boolean'
            ? boolean
            : F['type'] extends 'object'
              ? object
              : F['type'] extends (field: any) => field is infer R
                ? R
                : unknown;

type RequiredFields<Fields extends Record<string, FieldProps>> = {
    [K in keyof Fields]: Fields[K]['required'] extends true ? K : never;
}[keyof Fields];
type OptionalFields<Fields extends Record<string, FieldProps>> = {
    [K in keyof Fields]: Fields[K]['required'] extends true ? never : K;
}[keyof Fields];

type ParseFields<Fields extends Record<string, FieldProps>> = {
    [K in OptionalFields<Fields>]?: ParseField<Fields[K]>;
} & {
    [K in RequiredFields<Fields>]: ParseField<Fields[K]>;
};

const parseNumber = (value: ParsedQs[string], fieldName: string) => {
    if (typeof value !== 'string') {
        throw new Error(`Required type number for field ${fieldName}, but got ${typeof value}`);
    }
    const numValue = parseFloat(value);

    if (Number.isNaN(numValue) || numValue.toString() != value) {
        throw new Error(`Required number for field ${fieldName}, but got ${value}`);
    }

    return numValue;
};

const getQueryParams = <Fields extends Record<string, FieldProps>>(
    query: ParsedQs,
    fields: Fields,
): ParseFields<Fields> => {
    return Object.entries(fields).reduce((result, [fieldName, { type, required }]) => {
        if (required && !(fieldName in query)) {
            throw new BadRequestException(`Required field ${fieldName} is not present`);
        }
        if (!(fieldName in query) || query[fieldName] == null) {
            return result;
        }

        const value = query[fieldName];

        if (type === 'string') {
            return {
                ...result,
                [fieldName]: value.toString(),
            };
        }

        if (type === 'string[]') {
            if (!Array.isArray(value)) {
                return {
                    ...result,
                    [fieldName]: [value],
                };
            }

            return {
                ...result,
                [fieldName]: value,
            };
        }

        if (type === 'number') {
            return {
                ...result,
                [fieldName]: parseNumber(value, fieldName),
            };
        }

        if (type === 'number[]') {
            if (!Array.isArray(value)) {
                return {
                    ...result,
                    [fieldName]: [parseNumber(value, fieldName)],
                };
            }
            return {
                ...result,
                [fieldName]: value.map((item) => parseNumber(item, fieldName)),
            };
        }

        if (type === 'boolean') {
            return {
                ...result,
                [fieldName]: value === 'true',
            };
        }

        if (type === 'JSON') {
            let parse;
            try {
                parse = JSON.parse(value as string);
            } catch (error) {
                parse = value;
            }
            return {
                ...result,
                [fieldName]: parse,
            };
        }

        if (typeof type === 'function') {
            return type(value)
                ? {
                      ...result,
                      [fieldName]: value,
                  }
                : result;
        }

        return {
            ...result,
            [fieldName]: value,
        };
    }, {} as ParseFields<Fields>);
};

export default getQueryParams;
