export type TTagsData = {
    assetId: string;
    bgColor?: string;
    canBreed?: boolean;
    duckNumber?: number | null;
    generationName?: string;
    generationNumber?: string;
    name: string;
    rarity?: number;
    rarityColor: string;
    withoutGeneration?: boolean;

    huntCapacityLeft: number;
    huntCapacityTotal: number;
    huntPower: number;
};

export type TTagsTurtleData = {
    assetId: string;
    bgColor?: string;
    canBreed?: boolean;
    turtleNumber?: number | null;
    generationName?: string;
    generationNumber?: string;
    name: string;
    farmingPower?: number;
    farmingColor: string;
    withoutGeneration?: boolean;
};

export type TagTheme =
    | 'red'
    | 'light-green'
    | 'green'
    | 'yellow'
    | 'gray'
    | 'genotype'
    | 'magenta'
    | 'purple'
    | 'black'
    | 'fancy'
    | 'silver';
