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
    farmingPower: number;
    veggFarmingPower?: number;
    stakedBefore: boolean;
    houseType: { title: string; value: number } | null;
};

export type TUpperTagsData = {
    assetId: string;
};

export type TTagsTurtleData = {
    assetId: string;
    bgColor?: string;
    canBreed?: boolean;
    animalNumber?: number;
    generationName?: string;
    generationNumber?: string;
    name: string;
    farmingPower?: number;
    farmingColor: string;
    withoutGeneration?: boolean;
};

export type TTagsAnimalData = {
    assetId: string;
    bgColor?: string;
    canBreed?: boolean;
    isMutant?: boolean;
    animalNumber?: number | null;
    generationName?: string;
    generationNumber?: string;
    name: string;
    basePower?: number;
    farmingPower?: number;
    farmingColor: string;
    withoutGeneration?: boolean;
    rarity?: number;
    rarityColor?: string;
    stakedBefore?: boolean;
};

export type TTagsMutantData = {
    assetId: string;
    bgColor?: string;
    mutantNumber?: number | null;
    generationName?: string;
    generationNumber?: string;
    name: string;
    farmingPower?: number;
    farmingColor: string;
    withoutGeneration?: boolean;
    description: string;
    rarity?: number;
    rarityColor: string;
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
    | 'silver'
    | 'blue'
    | 'pink';
