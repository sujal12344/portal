import { AllAnimalProps } from '$shared/types/animals';
import { IMutantDetailsLocked } from '$shared/types/mutants';

export function hasFarmingPower(obj: Partial<AllAnimalProps>): obj is { farmingPower: number } {
    return 'farmingPower' in obj && typeof obj.farmingPower === 'number' && !!obj.farmingPower;
}

export function hasEstimatedFarmingPower(
    obj: AllAnimalProps['farmingParams'],
): obj is NonNullable<AllAnimalProps['farmingParams']> & { estimatedFarmingPower: number } {
    return (
        obj !== undefined &&
        'estimatedFarmingPower' in obj &&
        typeof obj.estimatedFarmingPower === 'number' &&
        !!obj.estimatedFarmingPower
    );
}

export function hasToClaimDefault(
    obj: AllAnimalProps['farmingParams'],
): obj is NonNullable<AllAnimalProps['farmingParams']> & { toClaim: number } {
    return obj !== undefined && 'toClaim' in obj && typeof obj.toClaim === 'number';
}

export function hasMutantToClaim(
    obj: IMutantDetailsLocked['farmingParams'],
): obj is NonNullable<IMutantDetailsLocked['farmingParams']> & { [key: string]: { toClaim: number } } {
    return (
        obj !== undefined &&
        typeof obj === 'object' &&
        ('EGG' in obj || 'VEGG' in obj || 'SPICE' in obj || 'FEED' in obj) &&
        Object.values(obj).some(
            (value) => value && typeof value === 'object' && 'toClaim' in value && typeof value.toClaim === 'number',
        )
    );
}
