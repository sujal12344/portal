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

export const useJackpotColorSelection = (
    animalType: AnimalType,
    animalName: string,
    externalStakingItems?: Record<string, number>,
) => {
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { data: fetchedStakingItems, refetch: refetchStakingItems } = useStakingItem(animalType);

    const stakingItems = externalStakingItems || fetchedStakingItems;

    const showColorSelection = useEffectiveCallback(async (callback: (color?: string) => void) => {
        if (!stakingItems) {
            callback();
            return;
        }

        const animalProps = ANIMAL_PROPERTIES[animalType];
        const stakingItemName = singularize(
            animalProps.stakingItem,
            animalType === (AnimalType.TURTLES || AnimalType.DUCKS),
        );

        const handleColorSelect = (color: string) => {
            Swal.close();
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
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: t('cancel', { ns: 'translations' }),
            customClass: { closeButton: 'btn-close-modal' },
        });
    });

    return { showColorSelection, stakingItems, refetchStakingItems };
};
