import artefactService from '$/services/api/artefact';
import { ANIMAL_PROPERTIES, ASSET, WEARABLE_ITEM_GROUP } from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { CONTAINABLE_ITEMS, STAKEABLE_ITEMS } from '$shared/services/artefact';
import { AnimalType } from '$shared/types/animals';
import { AccountBoosterType, ArtefactType } from '$shared/types/artefacts';
import { IArtefactV2 } from '$shared/types/items';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import { capitalize, getEnv, singularize } from '$shared/utils';
import { ModalConfigsFilterActions } from './types';

type ItemWarArray = {
    assetId: string;
    level: string;
    type: string;
    count: number;
    status: string;
    eggInvested: number;
    blacklisted: boolean;
    artefact: { id: string; level: number; eggInvested: number; blacklisted: boolean };
};

export const reduceListItemsArtifacts = (
    arrayItems: IArtefactV2[],
    excludedNames: string[] = [],
): Array<{
    item: IArtefactV2;
    count: number;
}> => {
    const groupedItems = arrayItems.reduce(
        (acc, item) => {
            const key = item.name === 'DUCK-MANTLE-0' ? `${item.name}-level-${item.level}` : item.name;

            if (!acc[key]) {
                acc[key] = { item, count: 0 };
            }
            acc[key].count++;
            return acc;
        },
        {} as Record<string, { item: IArtefactV2; count: number }>,
    );

    const filteredItems = Object.values(groupedItems).filter(({ item }) => !excludedNames.includes(item.name));

    const excludedItems = excludedNames
        .filter((name) => arrayItems.some((item) => item.name === name))
        .map((name) => ({
            item: arrayItems.find((item) => item.name === name)!,
            count: 0,
        }));

    return [...filteredItems, ...excludedItems].sort((a, b) => b.item.name.localeCompare(a.item.name));
};

export const reduceListItemsWar = (arrayItems: ItemWarArray[]): ItemWarArray[] => {
    const reducedItemsArray = Object.values(
        arrayItems.reduce((obj, item) => {
            const key = `${item.level}-${item.blacklisted}`; // Include blacklisted status in the key
            const level = item.level;
            const artefactId = item.assetId;
            const eggInvested = item.eggInvested;
            const type = item.type;
            const status = item.status;
            const blacklisted = item.blacklisted;
            const artefact = { id: item.assetId, level: item.level, eggInvested, blacklisted };

            obj[key] = obj[key] || { level, artefactId, type, status, artefact, count: 0 };

            obj[key].count++;
            return obj;
        }, {}),
    ) as ItemWarArray[];

    return reducedItemsArray;
};

export const getBoosters = ({ accountBoosters, tab }) => {
    const defaultRoutes = ['turtles', 'canines', 'felines', 'mutants', 'eagles'];
    const showDefault = !defaultRoutes.includes(tab);

    const isMistletoed = tab === 'canines' || tab === 'felines';

    const isActiveBooster = accountBoosters.filter((booster) => booster === 'ART-XMISTL') as AccountBoosterType[];
    const boosters = accountBoosters
        ? accountBoosters.map((booster) => ({
              isVisible: (!!booster && isMistletoed && isActiveBooster.includes(booster)) || (!!booster && showDefault),
              tooltipText: `tooltips.boosters.${booster.toLowerCase().replace('-', '_')}.description`,
              icon: artefactService.getItemImage(booster),
              title: `${booster.toLowerCase().replace('-', '_')}.title`,
              tooltipValues: '',
          }))
        : [];

    return [...boosters];
};

export const allMutantFarmData = (mutants: IMutantDetailsLocked[]) => {
    const mutantsToClaim = Object.keys(ASSET[String(getEnv()).toUpperCase()]).reduce(
        (acc, key) => {
            acc[key] = 0;
            return acc;
        },
        {} as Record<string, number>,
    );

    mutantsToClaim['VEGG'] = 0;
    mutantsToClaim['FEED'] = 0;

    const globalMutantsFarmingPower: Record<string, number> = {};
    const userShareMutantsFarmingPower: Record<string, string> = {};
    const userMutantsFarmingPower: Record<string, number> = {};

    mutants.forEach((mutant) => {
        if (mutant.type !== ANIMAL_PREFIXES.MTNT) return;

        if (mutant.farmingParams) {
            Object.entries(mutant.farmingParams).forEach(([key, value]) => {
                if (mutantsToClaim.hasOwnProperty(key) && value && typeof value === 'object' && 'toClaim' in value) {
                    if (mutant.farmingPower) {
                        userMutantsFarmingPower[key] = (userMutantsFarmingPower[key] || 0) + mutant.farmingPower;
                    }
                    mutantsToClaim[key] += value.toClaim;
                    if ('globalFarmingPower' in value && value.globalFarmingPower > 0) {
                        globalMutantsFarmingPower[key] = value.globalFarmingPower;
                    }
                    if (userMutantsFarmingPower[key] && globalMutantsFarmingPower[key]) {
                        userShareMutantsFarmingPower[key] = (
                            (userMutantsFarmingPower[key] / globalMutantsFarmingPower[key]) *
                            100
                        ).toFixed(2);
                    }
                }
            });
        }
    });
    const filteredToClaim = Object.fromEntries(Object.entries(mutantsToClaim).filter(([_, value]) => value !== 0));

    return {
        totalToClaim: filteredToClaim,
        userMutantsFarmingPower,
        userShareMutantsFarmingPower,
        globalMutantsFarmingPower,
    };
};

export const selectModalTexts = (
    configAction: ModalConfigsFilterActions,
    t,
    animalType?: AnimalType,
    artefact?: IArtefactV2,
) => {
    let header = '';
    let description = '';
    const stakingItem = animalType ? ANIMAL_PROPERTIES[animalType].stakingItem : '';
    const stakingItemName = animalType
        ? ANIMAL_PROPERTIES[animalType].stakingItemSingular || singularize(stakingItem, true)
        : '';
    const artefactName = artefact?.name.toLowerCase().replaceAll('-', '_');

    const capitalizedAnimalType = capitalize(singularize(t(`animals.${animalType?.toLocaleLowerCase()}s`)));
    if (configAction === ModalConfigsFilterActions.FARMING) {
        header = t(`modals.select.put_on_farming`, {
            item: t(`animals.${ANIMAL_PROPERTIES[animalType || ''].animalType.toLowerCase()}`),
        });
    }
    if (configAction === ModalConfigsFilterActions.FEED) {
        header = t(`modals.select.use_feed`);
        description = t(`modals.select.use_feed_description`);
    }
    if (configAction === ModalConfigsFilterActions.GLASSES) {
        header = t(`modals.select.select_duck`);
        description = t(`modals.select.wear_glasses_description`);
    }
    if (configAction === ModalConfigsFilterActions.MANTLE) {
        header = t(`modals.select.select_duck`);
        description = t(`modals.select.use_mantle_description`);
    }

    if (configAction === ModalConfigsFilterActions.MORE) {
        header = t(`modals.select.more_items`, { item: t(`${artefactName}.title`, { ns: 'ArtefactsTypes' }) });

        if (artefact?.name === 'ART-SNW_GLBES') {
            // If include dog here maybe this can break UI (not sure).
            header = t(`modals.select.select_shake`, { item: t(`${artefactName}.title`, { ns: 'ArtefactsTypes' }) });
            description = t(`modals.select.select_shake_description`, {
                item: t(`${artefactName}.title`, { ns: 'ArtefactsTypes' }),
            });
        }
        if (artefact && STAKEABLE_ITEMS.includes(artefact.name)) {
            header = t(`modals.select.stake_item`, { item: t(`${artefactName}.title`, { ns: 'ArtefactsTypes' }) });
        }
        if (artefact && WEARABLE_ITEM_GROUP[artefact.name]) {
            header = t(`modals.select.select_to_wear`, { item: t(`${artefactName}.title`, { ns: 'ArtefactsTypes' }) });
            description = t(`modals.select.select_to_wear_description`, {
                item: t(`${artefactName}.title`),
            });
        }
        if (artefact?.name === 'DUCK-MANTLE-0') {
            header = t(`modals.select.import_mantle`);
            description = t(`modals.select.import_mantle_description`);
        }
    }
    if (configAction === ModalConfigsFilterActions.POTION) {
        header = t(`modals.select.select_duck`);
        description = t(`modals.select.use_potion_description`);
    }
    if (configAction === ModalConfigsFilterActions.MIRROR) {
        header = t(`artefact.modal.select_animal_to_copy.title`, { animalType: capitalizedAnimalType });
    }

    return { header, description };
};

export const selectButtonText = (t, artefact: IArtefactV2, count?: number) => {
    if (count && count > 1) {
        return t('artefact.more');
    }

    if (artefact && STAKEABLE_ITEMS.includes(artefact.name as ArtefactType)) {
        if (artefact.lockedIn) {
            return t('artefact.deactivate');
        }

        return t('artefact.activate');
    }

    if (artefact && CONTAINABLE_ITEMS.includes(artefact.name as ArtefactType) && !artefact.lockedIn) {
        return t('artefact.activate');
    }

    if (artefact && Object.keys(WEARABLE_ITEM_GROUP).includes(artefact.name)) {
        return t('artefact.equip');
    }

    if (artefact.name === 'DUCK-MANTLE-0') {
        return t('artefact.import');
    }

    return t('artefact.use');
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const itemsTabIsEmpty = (obj: { arGlasses: number; [key: string]: any }): boolean => {
    if (obj.arGlasses !== 0) return false;

    for (const key in obj) {
        if (key === 'arGlasses') continue;

        const value = obj[key];

        if (Array.isArray(value) && value.length > 0) {
            return false;
        }

        if (typeof value === 'object' && value !== null && Object.keys(value).length > 0) {
            return false;
        }
    }

    return true;
};
