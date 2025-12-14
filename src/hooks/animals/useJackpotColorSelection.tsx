import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import SelectStakingItemContent from '$/components/Cards/Animal/SelectStakingItemContent';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useStakingItem } from '$/hooks/items';

/**
 * Custom hook for jackpot animal color selection
 * Opens a modal to let user select which perch/beach/docking color to use for farming
 *
 * @param animalType - Type of animal (DUCKS, TURTLES, etc.)
 * @param animalName - Name of the animal for display
 * @param externalStakingItems - Optional: Pass staking items from parent (for ducks, use usePerches)
 * @returns Function that shows color selection modal and executes callback with selected color
 */
export const useJackpotColorSelection = (
    animalType: AnimalType,
    animalName: string,
    externalStakingItems?: Record<string, number>,
) => {
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { data: fetchedStakingItems, refetch: refetchStakingItems } = useStakingItem(animalType);

    // Use external staking items if provided (for ducks), otherwise use fetched items
    const stakingItems = externalStakingItems || fetchedStakingItems;

    // console.log('🎯 useJackpotColorSelection:', { animalType, stakingItems, externalStakingItems });
    /**
     * Shows color selection modal for jackpot animals
     *
     * Flow:
     * 1. Check if stakingItems available
     * 2. Show modal with available colors
     * 3. User selects color
     * 4. Close modal and execute callback with selected color
     *
     * @param callback - Function to execute after color selection. Receives selected color or undefined if cancelled.
     */
    const showColorSelection = useEffectiveCallback(async (callback: (color?: string) => void) => {
        // No staking items data - proceed without selection
        if (!stakingItems) {
            callback();
            return;
        }

        // console.log('🚀 Showing jackpot color selection modal for', animalType, animalName);

        const animalProps = ANIMAL_PROPERTIES[animalType];
        const stakingItemName = singularize(
            animalProps.stakingItem,
            animalType === AnimalType.TURTLES || animalType === AnimalType.DUCKS,
        );

        const handleColorSelect = (color: string) => {
            Swal.close(); // Close modal before starting transaction
            callback(color);
        };

        openSwalWrapper(SwalType.Simple, {
            title: t('farming_tab.select_staking_item_title', { animalName, stakingItem: stakingItemName }),
            html: (
                <SelectStakingItemContent
                    animalType={animalType}
                    stakingItems={stakingItems}
                    onSelectColor={handleColorSelect}
                />
            ),
            showConfirmButton: false, // No confirm button - direct selection
            showCancelButton: true, // Cancel button for clarity
            cancelButtonText: t('cancel', { ns: 'translations' }),
            customClass: { closeButton: 'btn-close-modal' },
        });
    });

    return { showColorSelection, stakingItems, refetchStakingItems };
};
