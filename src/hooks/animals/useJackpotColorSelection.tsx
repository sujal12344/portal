import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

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
    const stakingItem = ANIMAL_PROPERTIES[animalType].stakingItemSingular;

    const showColorSelection = useEffectiveCallback(async (callback: (color?: string) => void) => {
        if (!stakingItems) {
            callback();
            return;
        }

        const handleColorSelect = (color: string) => {
            Swal.close();
            callback(color);
        };

        openSwalWrapper(SwalType.Simple, {
            title: t('farming_tab.select_staking_item_title', { animalName, stakingItem }),
            html: (
                <SelectStakingItemContent
                    animalType={animalType}
                    stakingItems={stakingItems}
                    onSelectColor={handleColorSelect}
                />
            ),
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: t('common.cancel'),
            customClass: { closeButton: 'btn-close-modal' },
        });
    });

    return { showColorSelection, stakingItems, refetchStakingItems };
};
