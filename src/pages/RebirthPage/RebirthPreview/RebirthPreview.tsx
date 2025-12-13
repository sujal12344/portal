import React, { useEffect, useState } from 'react';

import { RebirthProps } from '$shared/types';
import { AnimalType } from '$shared/types/animals';

import Title from '$/components/common/Title';
import artefactService from '$/services/api/artefact';
import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';
import staticsService from '$/services/statics';
import { showErrorMessage } from '$/services/utils';
import { getBeachUrl, getDockingUrl, getPerchUrl, getStakingItemUrl, getVPerchUrl } from '$/utils/cards';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';

import st from './RebirthPreview.module.scss';
import eaglesService from '$/services/api/eagles';
import mutantsService from '$/services/api/mutants';
import { AllAnimalServices } from '$/types/animal';
import { ANIMAL_PROPERTIES, ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { useTranslation } from 'react-i18next';

const arGlasses = '/svg/optic-glasses.svg';

type RebirthPaths = 'rebirth-duck' | 'rebirth-turtle' | 'rebirth-canine' | 'rebirth-feline' | 'rebirth-eagle';

interface IRebirthPreview {
    rebirthType: RebirthPaths;
    prize: string;
    rebirthDetails: RebirthProps;
    giftDouble?: boolean;
}

const itemNames = {
    'AR': 'Ar Glasses',
    'ART-FIRE_ARMOUR': 'Fire Armor Suit',
    'ART-FIRE_SHIELD': 'Fire Suit Shield',
    'ART-FIRE_TAIL': 'Fire Suit Tail',
    'ART-FEED5': '+5 Feed Limit',
    'ART-FEED10': '+10 Feed Limit',
    'ART-FEED15': '+15 Feed Limit',
    'ART-FEED20': '+20 Feed Limit',
    'ART-FEED25': '+25 Feed Limit',
    'ART-FEED50': '+50 Feed Limit',
    'ART-FEED100': '+100 Feed Limit',
    'ART-FEED500': '+500 Feed Limit',
    'ART-CROWN': 'Crown',
    'ART-BUILTBODY': 'Built Body',
    'ART-SCEPTER': 'Scepter',
    'ART-SNAKE': 'Snake Pet',
    'ART-ROBODUCK': 'Roboduck Pet',
    'ART-KATANA': 'Katana',
    'ART-MUTARIUM-D': 'Mutarium D',
    'ART-MUTARIUM-G': 'Mutarium G',
    'ART-FREEGENE': 'Free Gene',
    'ART-FIXGENE': 'Fix Gene',
    'ART-POTION': 'Potion',
    'ART-HWERASE': 'Witchcraft Rebirth',
    'ART-HWRESCUE': 'Witchcraft Protection',
    'ART-CNDY': 'Candy',
    'ART-MIRROR': 'Mirror',
};

const RebirthPreview: React.FC<IRebirthPreview> = ({ rebirthType, prize, rebirthDetails, giftDouble }) => {
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [img, setImg] = useState('');
    const [name1, setName1] = useState('');
    const [img1, setImg1] = useState('');
    const [name2, setName2] = useState('');
    const [img2, setImg2] = useState('');
    const [bg, setBg] = useState({ type: '', color: '' });
    const [bg1, setBg1] = useState({ type: '', color: '' });
    const [bg2, setBg2] = useState({ type: '', color: '' });
    const [bonusItemName, setBonusItemName] = useState<string | undefined>(undefined);
    const animalType = rebirthType.split('-')[1].toUpperCase() as AnimalType;
    const serviceMap = {
        [AnimalType.DUCKS]: ducksService,
        [AnimalType.TURTLES]: turtlesService,
        [AnimalType.CANINES]: caninesService,
        [AnimalType.FELINES]: felinesService,
        [AnimalType.EAGLES]: eaglesService,
    };
    const animalService: Exclude<AllAnimalServices, typeof mutantsService> = serviceMap[animalType];

    const selectSecondIncubatorType = (rebirthType: Exclude<RebirthPaths, 'rebirth-duck'>) => {
        switch (rebirthType) {
            case 'rebirth-canine':
            case 'rebirth-feline':
                return turtlesService;
            case 'rebirth-eagle':
                return felinesService;
            case 'rebirth-turtle':
                return ducksService;
        }
    };

    useEffect(() => {
        const fetchBonusItem = async () => {
            if (rebirthDetails.bonusItem && !rebirthDetails.win1) {
                try {
                    const bonusAssetDetails = await artefactService.fetchOneArtefactDetails(rebirthDetails.bonusItem);
                    if (bonusAssetDetails && bonusAssetDetails.name) {
                        setBonusItemName(bonusAssetDetails.name);
                    }
                } catch (err) {
                    console.error('[RebirthPreview] Error fetching bonus item details:', err);
                }
            }
        };
        fetchBonusItem();
    }, [rebirthDetails.bonusItem, rebirthDetails.win1]);

    useEffect(() => {
        let itemName = '';
        let itemImg = '';
        let itemBg = { type: '', color: '' };
        const prizeRebirth = (prize, imageFunction, char, type) => {
            if (prize) {
                const itemNameArr = prize.split(char);
                const itemNamePrize = itemNameArr ? itemNameArr[itemNameArr.length - 1].toUpperCase() : itemNameArr[0];
                try {
                    const itemImg = type ? imageFunction(type, itemNamePrize) : imageFunction(itemNamePrize);
                    if (itemImg === '' || itemImg === undefined) {
                        return null;
                    }
                    const itemName = itemNamePrize;
                    return { itemName, itemImg };
                } catch (error) {
                    return null;
                }
            }
            return null;
        };

        const prizeDucklingRebirth = (prize, giftDouble) => {
            if (prize) {
                const itemNameArr = prize.split('_');
                const maxLvlFeed =
                    parseInt(itemNameArr[itemNameArr.length - 1], 10) * 2 > 100
                        ? 100
                        : parseInt(itemNameArr[itemNameArr.length - 1], 10) * 2;
                try {
                    const ducklingFeedingLvl = giftDouble
                        ? maxLvlFeed
                        : parseInt(itemNameArr[itemNameArr.length - 1], 10);
                    if (ducklingFeedingLvl < 11) {
                        itemName = `${itemNameArr[0]} $SPICE ${ducklingFeedingLvl}`;
                        itemImg = `ducks/ducklings/duckling-1.svg`;
                        return { itemName, itemImg };
                    }
                    if (ducklingFeedingLvl > 10 && ducklingFeedingLvl < 21) {
                        itemName = `${itemNameArr[0]} $SPICE ${ducklingFeedingLvl}`;
                        itemImg = `ducks/ducklings/duckling-2.svg`;
                        return { itemName, itemImg };
                    }
                    if (ducklingFeedingLvl > 20) {
                        itemName = `${itemNameArr[0]} $SPICE ${ducklingFeedingLvl}`;
                        itemImg = `ducks/ducklings/duckling-3.svg`;
                        return { itemName, itemImg };
                    }
                    return null;
                } catch (error) {
                    return null;
                }
            }
            return null;
        };

        const prizeARRebirth = (prize) => {
            try {
                if (prize === 'ar') {
                    itemName = 'Ar Glasses';
                    itemImg = arGlasses;
                    return { itemName, itemImg };
                }
                return null;
            } catch (error) {
                return null;
            }
        };

        const prizeGenesisTurtle = async (prize: string, result) => {
            if (prize && prize.toLowerCase() === 'trtl_incubator') {
                try {
                    const newTurtleId = result;
                    if (newTurtleId !== undefined) {
                        const oneTurtleDetails = await turtlesService.getOneAnimalDetailsV2(newTurtleId);
                        const { animalDetails } = turtlesService.getAnimalParametersFromGenotype(oneTurtleDetails.name);
                        const itemName = oneTurtleDetails.name;
                        const itemImg = animalDetails.image;

                        return { itemName, itemImg };
                    }
                } catch (error) {
                    showErrorMessage(error);
                }
            }
            return null;
        };

        const prizeStakeItem = (prize) => {
            if (prize) {
                const itemNameArr = prize.split('_');
                const perchName = itemNameArr[0].toUpperCase();
                try {
                    if (perchName === 'BEACH') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getBeachUrl(itemNameArr[itemNameArr.length - 1]);
                        itemBg = { type: AnimalType.TURTLES, color: prize[prize.length - 1] };
                        return { itemName, itemImg, itemBg };
                    }
                    if (perchName === 'PERCH') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getPerchUrl(itemNameArr[itemNameArr.length - 1]);
                        itemBg = { type: AnimalType.DUCKS, color: prize[prize.length - 1] };
                        return { itemName, itemImg, itemBg };
                    }
                    if (perchName === 'VPERCH') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getVPerchUrl();
                        itemBg = { type: AnimalType.DUCKS, color: prize[prize.length - 1] };
                        return { itemName, itemImg, itemBg };
                    }
                    if (perchName === 'DOCKING') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getDockingUrl(itemNameArr[itemNameArr.length - 1]);
                        itemBg = { type: AnimalType.CANINES, color: prize[prize.length - 1] };
                        return { itemName, itemImg, itemBg };
                    }
                    if (perchName === 'BATTLEGROUND') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getStakingItemUrl(itemNameArr[itemNameArr.length - 1], AnimalType.FELINES);
                        itemBg = { type: AnimalType.FELINES, color: prize[prize.length - 1] };
                        return { itemName, itemImg, itemBg };
                    }
                    if (perchName === 'GARAGE') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getStakingItemUrl(itemNameArr[itemNameArr.length - 1], AnimalType.EAGLES);
                        itemBg = { type: AnimalType.EAGLES, color: prize[prize.length - 1] };
                        return { itemName, itemImg, itemBg };
                    }
                    return null;
                } catch (error) {
                    return null;
                }
            }
            return null;
        };

        const prizeGenesisAnimal = async (prize: string, result, isSecondPrize = false) => {
            if (prize === 'incubator') {
                try {
                    if (isSecondPrize) {
                        if (rebirthType === 'rebirth-duck') {
                            const itemName = `Duckling $SPICE 100`;
                            const itemImg = `ducks/ducklings/duckling-3.svg`;
                            return { itemName, itemImg };
                        } else {
                            const secondAnimalDetails =
                                await selectSecondIncubatorType(rebirthType).getOneAnimalDetailsV2(result);
                            const { animalDetails } = selectSecondIncubatorType(
                                rebirthType,
                            ).getAnimalParametersFromGenotype(secondAnimalDetails.name);
                            const itemName = secondAnimalDetails.name;
                            const itemImg = animalDetails.image;
                            const itemBg = {
                                type: ANIMAL_TYPE_BY_PREFIX[itemName.split('-')[0]],
                                color: itemName[itemName.length - 1],
                            };
                            return { itemName, itemImg, itemBg };
                        }
                    }

                    const oneAnimalDetails = await animalService.getOneAnimalDetailsV2(result);
                    const { animalDetails } = animalService.getAnimalParametersFromGenotype(oneAnimalDetails.name);
                    const itemName = oneAnimalDetails.name;
                    const itemImg = animalDetails.image;
                    const itemBg = {
                        type: ANIMAL_TYPE_BY_PREFIX[itemName.split('-')[0]],
                        color: itemName[itemName.length - 1],
                    };

                    return { itemName, itemImg, itemBg };
                } catch (err) {
                    showErrorMessage(t, err);
                }
            }
            return null;
        };

        const prizeGenesisFromOtherIncubator = async (prize: string, result) => {
            try {
                const newDuckId = result;
                if (newDuckId !== undefined) {
                    try {
                        const type = prize.split('_')[0].toUpperCase();
                        const selectedService = serviceMap[ANIMAL_TYPE_BY_PREFIX[type]];
                        const oneAnimalDetails = await selectedService.getOneAnimalDetailsV2(newDuckId);
                        const { animalDetails } = selectedService.getAnimalParametersFromGenotype(
                            oneAnimalDetails.name,
                        );
                        const itemName = oneAnimalDetails.name;
                        const itemImg = animalDetails.image;
                        const itemBg = {
                            type: ANIMAL_TYPE_BY_PREFIX[itemName.split('-')[0]],
                            color: itemName[itemName.length - 1],
                        };
                        return { itemName, itemImg, itemBg };
                    } catch (error) {
                        showErrorMessage(error);
                        return null;
                    }
                }

                return null;
            } catch (error) {
                return null;
            }
        };

        const prizeJackpotRebirth = (prize) => {
            try {
                if (prize === 'phoenix') {
                    const xmas = true;
                    itemName = xmas ? 'Xmas Jackpot' : 'Phoenix';
                    itemImg = xmas
                        ? ducksService.getDuckImage('DUCK-WWWWXMAS-JU')
                        : ducksService.getDuckImage('DUCK-WWWWWWWW-JU');

                    return { itemName, itemImg };
                }
                return null;
            } catch (error) {
                return null;
            }
        };

        const prizeJackpot = async (win) => {
            try {
                if (win === 'jackpot') {
                    const itemImg = animalService.getAnimalImageByAssetId(rebirthDetails.result);
                    const itemName = (await animalService.getOneAnimalDetailsV2(rebirthDetails.result as string)).name;
                    return { itemName, itemImg };
                }
                return null;
            } catch (error) {
                return null;
            }
        };

        const getPrize = async (prize, resultWin, giftDouble, isSecondPrize?: boolean) => {
            const functionsList = [
                async (prize) => prizeGenesisFromOtherIncubator(prize, resultWin),
                async (prize) => prizeGenesisAnimal(prize, resultWin, isSecondPrize),
                async (prize) => prizeGenesisTurtle(prize, resultWin),
                (prize) => prizeDucklingRebirth(prize, giftDouble),
                (prize) => prizeARRebirth(prize),
                (prize) => prizeJackpotRebirth(prize),
                (prize) => prizeStakeItem(prize),
                async (prize) => prizeJackpot(prize),
                (prize) => prizeRebirth(prize, staticsService.get, null, 'REBIRTH_OUTCOMES'),
                (prize) => prizeRebirth(prize, staticsService.get, '_', 'REBIRTH_OUTCOMES'),
                (prize) => prizeRebirth(prize, artefactService.getItemImage, '!', null),
            ];
            const results = await Promise.all(functionsList.map(async (foo) => foo(prize)));
            const result = results.find((resultObject) => resultObject);
            if (result) {
                itemName = result.itemName;
                itemImg = result.itemImg;
                itemBg =
                    'itemBg' in result ? (result.itemBg as { type: string; color: string }) : { type: '', color: '' };

                return { itemName, itemImg, itemBg };
            }
        };

        const getResult = async () => {
            const primaryResult = await getPrize(prize, rebirthDetails.result, giftDouble);

            const hasBonus = rebirthDetails.win1 || bonusItemName;

            if (giftDouble && hasBonus) {
                let bonusPrize: string | undefined;
                const bonusAssetId = rebirthDetails.bonusItem;

                if (bonusAssetId && !rebirthDetails.win1?.startsWith('ART-')) {
                    try {
                        const bonusAssetDetails = await artefactService.fetchOneArtefactDetails(bonusAssetId);
                        if (bonusAssetDetails && bonusAssetDetails.name) {
                            bonusPrize = `item!${bonusAssetDetails.name}`;
                        }
                    } catch (err) {
                        console.error('[RebirthPreview] Error fetching bonus item:', err);
                    }
                }

                const doubledResult = await getPrize(prize, rebirthDetails.result, false, true);
                const bonusResult = bonusPrize ? await getPrize(bonusPrize, bonusAssetId, false, false) : null;

                if (primaryResult) {
                    setImg(primaryResult.itemImg);
                    setName(primaryResult.itemName);
                    setBg(primaryResult.itemBg);
                }
                if (doubledResult) {
                    setName1(doubledResult.itemName);
                    setImg1(doubledResult.itemImg);
                    setBg1(doubledResult.itemBg);
                }
                if (bonusResult) {
                    setName2(bonusResult.itemName);
                    setImg2(bonusResult.itemImg);
                    setBg2(bonusResult.itemBg);
                }
            } else {
                const secondaryPrize = rebirthDetails.win1 || bonusItemName;
                const secondaryResult = rebirthDetails.result1 || rebirthDetails.bonusItem;
                const shouldFetchSecondary = giftDouble || secondaryPrize;

                const secundaryResult = shouldFetchSecondary
                    ? await getPrize(secondaryPrize, secondaryResult, giftDouble, true)
                    : null;

                if (primaryResult) {
                    setImg(primaryResult.itemImg);
                    setName(primaryResult.itemName);
                    setBg(primaryResult.itemBg);
                }
                if (secundaryResult) {
                    setName1(secundaryResult.itemName);
                    setImg1(secundaryResult.itemImg);
                    setBg1(secundaryResult.itemBg);
                }
            }
        };
        getResult();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rebirthType, giftDouble, prize, rebirthDetails, rebirthDetails.result, animalService, bonusItemName]);
    const animalProps = bg?.type ? ANIMAL_PROPERTIES[bg.type] : undefined;
    const animalProps1 = bg1?.type ? ANIMAL_PROPERTIES[bg1.type] : undefined;
    const animalProps2 = bg2?.type ? ANIMAL_PROPERTIES[bg2.type] : undefined;
    const bgColor = animalProps?.colors[bg.color];
    const bgColor1 = animalProps1?.colors[bg.color];
    const bgColor2 = animalProps2?.colors[bg2.color];

    return (
        <div className={st.contentContainer}>
            <div className={st.imageContainer} style={{ background: `#${bgColor}` }}>
                <img className={st.rebirthImage} src={img} alt={`${name}`} />

                <Title size="h2" className={st.title}>
                    {itemNames[name] || name}
                </Title>
            </div>
            {name1 !== '' && (
                <div className={st.imageContainer} style={{ background: `#${bgColor1}` }}>
                    <img className={st.rebirthImage} src={img1} alt={name1} />
                    <Title size="h2" className={st.title}>
                        {(rebirthDetails.win1 || rebirthDetails.bonusItem) && !giftDouble && 'Bonus: '}
                        {itemNames[name1] || name1}
                    </Title>
                </div>
            )}
            {name2 !== '' && (
                <div className={st.imageContainer} style={{ background: `#${bgColor2}` }}>
                    <img className={st.rebirthImage} src={img2} alt={name2} />
                    <Title size="h2" className={st.title}>
                        Bonus: {itemNames[name2] || name2}
                    </Title>
                </div>
            )}
        </div>
    );
};
export default RebirthPreview;
