import type { TLocation } from '$shared/types';

import type { HighlightConfig } from './types';

const isString = (value: string): boolean => /^"/.test(value);
const isKey = (value: string): boolean => /:$/.test(value);
const isBoolean = (value: string): boolean => /true|false/.test(value);
const isNull = (value: string): boolean => /null/.test(value);

const stringRegExp = /"(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?/;
const reservedWordsRegExp = /\b(true|false|null)\b/;
const numberRegExp = /-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?/;

const commonRegExp = new RegExp(stringRegExp || reservedWordsRegExp || numberRegExp, 'g');

export const syntaxHighlight = (
    json: string,
    { numberClass, keyClass, stringClass, booleanClass, nullClass }: HighlightConfig,
): string =>
    json
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(commonRegExp, (match: string) => {
            let cls = numberClass;

            if (isString(match)) {
                if (isKey(match)) {
                    cls = keyClass;
                } else {
                    cls = stringClass;
                }
            } else if (isBoolean(match)) {
                cls = booleanClass;
            } else if (isNull(match)) {
                cls = nullClass;
            }

            return `<span class="${cls}">${match}</span>`;
        });

export const getStaticMap = ({ coordinates: [lng, lat] }: TLocation): string =>
    `//maps.googleapis.com/maps/api/staticmap?&size=320x480&center=${lat},${lng}&zoom=15&style=visibility:&style=feature:water%7Celement:geometry%7Cvisibility:on&style=feature:landscape%7Celement:geometry%7Cvisibility:on&markers=anchor:center%7Cicon:https://wavesducks.com/static/img/hunt/mini-golden-egg.png%7C${lat},${lng}&key=${import.meta.env.VITE_VITE_GMAPS_API_KEY}`;

export const getMapLink = ({ coordinates: [lng, lat] }: TLocation): string =>
    `//www.google.com/maps/place/${lat},${lng}`;
