// partImporter.ts

type Variant = string;
type Part = string;

export function importAnimalPart(animal: string, part: Part, variants: Variant[]) {
    return variants.reduce(
        (obj, variant) => {
            obj[variant] = require(`../../assets/${animal}/parts/${part}/${variant}.svg`).default;
            return obj;
        },
        {} as Record<Variant, any>,
    );
}

export function importAnimalStyles(stylePrefix: string, variants: Variant[]) {
    return variants.reduce(
        (obj, variant) => {
            obj[variant] = require(`../../assets/styles/${stylePrefix}${variant}.css`).default;
            return obj;
        },
        {} as Record<Variant, any>,
    );
}
