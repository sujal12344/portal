import ducksService from '$/services/api/ducks';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums/animals_prefixes';
import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { ANIMAL_SERVICE_MAP } from './constants';

export interface DisplayInfo {
    displayName: string;
    displayType: string;
}

const PREFIX_TO_TYPE = Object.entries(ANIMAL_PREFIXES).reduce<Record<string, string>>((acc, [key, value]) => {
    acc[value] = key;
    return acc;
}, {});

export function getAnimalDisplayInfo(card: IAnimalDetailsV2): DisplayInfo {
    const animalType = PREFIX_TO_TYPE[card.type] ? ANIMAL_TYPE_BY_PREFIX[card.type] || card.type : card.type;

    let displayName = card.name;
    const displayType = animalType.charAt(0) + animalType.slice(1).toLowerCase();

    try {
        if (animalType === AnimalType.DUCKS) {
            const parts = card.name.split('-');
            if (parts.length > 1) {
                const genoType = parts[1];
                displayName = ducksService.getDuckNameFromGene(genoType);
            }
        } else if (animalType in ANIMAL_SERVICE_MAP) {
            const service = ANIMAL_SERVICE_MAP[animalType as keyof typeof ANIMAL_SERVICE_MAP];
            const params = service.getAnimalParameters(card.name, card.assetId, card.connections, card.locks);
            displayName = params.animalDetails.name;
        }
    } catch (error) {
        console.error('Error getting animal display name:', error);
    }

    return { displayName, displayType };
}

export function getUniqueAnimalTypes(cards: IAnimalDetailsV2[]): string[] {
    const types = new Set(cards.map((card) => ANIMAL_TYPE_BY_PREFIX[card.type] || card.type));
    return Array.from(types);
}
