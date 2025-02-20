import React, { useEffect, useState } from 'react';

import { RebirthProps } from '$shared/types';
import { AnimalType } from '$shared/types/animals';

import arGlasses from '$/assets/svg/optic-glasses.svg';
import Title from '$/components/common/Title';
import artefactService from '$/services/api/artefact';
import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';
import staticsService from '$/services/statics';
import { showErrorMessage } from '$/services/utils';
import { getBeachUrl, getDockingUrl, getPerchUrl, getStakingItemUrl } from '$/utils/cards';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';

import st from './RebirthPreview.module.scss';

type RebirthPaths = 'rebirth-duck' | 'rebirth-turtle' | 'rebirth-canine' | 'rebirth-feline' | 'rebirth-mutant';

interface IRebirthPreview {
    rebirthType: RebirthPaths;
    prize: string;
    rebirthDetails: RebirthProps;
    giftDouble?: boolean;
}

const itemNames = {
    'AR': 'Ar Glasses',
    'ART-FIRE_ARMOUR': 'Fire Armor Suit',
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
};

const RebirthPreview: React.FC<IRebirthPreview> = ({ rebirthType, prize, rebirthDetails, giftDouble }) => {
    const [name, setName] = useState('');
    const [img, setImg] = useState('');
    const [name1, setName1] = useState('');
    const [img1, setImg1] = useState('');
    useEffect(() => {
        let itemName = '';
        let itemImg = '';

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
            if (prize.toLowerCase() === 'trtl_incubator') {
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
                        return { itemName, itemImg };
                    }
                    if (perchName === 'PERCH') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getPerchUrl(itemNameArr[itemNameArr.length - 1]);
                        return { itemName, itemImg };
                    }
                    if (perchName === 'DOCKING') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getDockingUrl(itemNameArr[itemNameArr.length - 1]);
                        return { itemName, itemImg };
                    }
                    if (perchName === 'BATTLEGROUND') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getStakingItemUrl(itemNameArr[itemNameArr.length - 1], AnimalType.FELINES);
                        return { itemName, itemImg };
                    }
                    if (perchName === 'GARAGE') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getStakingItemUrl(itemNameArr[itemNameArr.length - 1], AnimalType.EAGLES);
                        return { itemName, itemImg };
                    }
                    return null;
                } catch (error) {
                    return null;
                }
            }
            return null;
        };

        const prizeGenesisAnimal = async (prize: string, result) => {
            let animalService:
                | typeof turtlesService
                | typeof caninesService
                | typeof felinesService
                | typeof ducksService;
            if (prize === 'incubator') {
                switch (rebirthType) {
                    case 'rebirth-duck':
                        animalService = ducksService;
                        break;
                    case 'rebirth-turtle':
                        animalService = turtlesService;
                        break;
                    case 'rebirth-canine':
                        animalService = caninesService;
                        break;
                    case 'rebirth-feline':
                        animalService = felinesService;
                        break;
                    default:
                        animalService = turtlesService;
                }

                try {
                    const oneAnimalDetails = await animalService.getOneAnimalDetailsV2(result);
                    const { animalDetails } = await animalService.getAnimalParametersFromGenotype(
                        oneAnimalDetails.name,
                    );
                    const itemName = oneAnimalDetails.name;
                    const itemImg = animalDetails.image;
                    return { itemName, itemImg };
                } catch (err) {
                    showErrorMessage(err);
                }
            }
            return null;
        };

        const prizeGenesisFromOtherIncubator = async (prize: string, result) => {
            const serviceMap = {
                duck: ducksService,
                turtle: turtlesService,
                canine: caninesService,
                feline: felinesService,
            };
            //TODO: soon will have a merge with a type for this typeof service, for now it's just a workaround
            const service:
                | typeof turtlesService
                | typeof caninesService
                | typeof felinesService
                | typeof ducksService
                | undefined = serviceMap[prize.split('_')[0]];
            try {
                if (service) {
                    const newDuckId = result;
                    if (newDuckId !== undefined) {
                        try {
                            const oneAnimalDetails = await service.getOneAnimalDetailsV2(newDuckId);
                            const { animalDetails } = await service.getAnimalParametersFromGenotype(
                                oneAnimalDetails.name,
                            );
                            const itemName = oneAnimalDetails.name;
                            const itemImg = animalDetails.image;
                            return { itemName, itemImg };
                        } catch (error) {
                            showErrorMessage(error);
                            return null;
                        }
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
                    let itemImg;
                    let itemName;
                    switch (rebirthType) {
                        case 'rebirth-duck':
                            itemImg = await ducksService.getAnimalImageByAssetId(rebirthDetails.result);
                            itemName = (await ducksService.getOneDuckDetailsV2(rebirthDetails.result as string)).name;
                            break;
                        case 'rebirth-turtle':
                            itemImg = await turtlesService.getAnimalImageByAssetId(rebirthDetails.result);
                            itemName = (await turtlesService.getOneAnimalDetailsV2(rebirthDetails.result as string))
                                .name;
                            break;
                        case 'rebirth-canine':
                            itemImg = await caninesService.getAnimalImageByAssetId(rebirthDetails.result);
                            itemName = (await caninesService.getOneAnimalDetailsV2(rebirthDetails.result as string))
                                .name;
                            break;
                        case 'rebirth-feline':
                            itemImg = await felinesService.getAnimalImageByAssetId(rebirthDetails.result);
                            itemName = (await felinesService.getOneAnimalDetailsV2(rebirthDetails.result as string))
                                .name;
                            break;
                        default:
                            itemImg = await turtlesService.getAnimalImageByAssetId(rebirthDetails.result);
                    }
                    return { itemName, itemImg };
                }
                return null;
            } catch (error) {
                return null;
            }
        };

        const getPrize = async (prize, resultWin, giftDouble) => {
            console.log(prize, resultWin);
            const functionsList = [
                async (prize) => prizeGenesisFromOtherIncubator(prize, resultWin),
                (prize) => prizeGenesisAnimal(prize, resultWin),
                (prize) => prizeGenesisTurtle(prize, resultWin),
                (prize) => prizeDucklingRebirth(prize, giftDouble),
                (prize) => prizeARRebirth(prize),
                (prize) => prizeJackpotRebirth(prize),
                (prize) => prizeStakeItem(prize),
                (prize) => prizeJackpot(prize),
                (prize) => prizeRebirth(prize, staticsService.get, null, 'REBIRTH_OUTCOMES'),
                (prize) => prizeRebirth(prize, staticsService.get, '_', 'REBIRTH_OUTCOMES'),
                (prize) => prizeRebirth(prize, artefactService.getItemImage, '!', null),
            ];

            const results = await Promise.all(functionsList.map(async (foo) => foo(prize)));
            const result = results.find((resultObject) => resultObject);

            if (result) {
                itemName = result.itemName;
                itemImg = result.itemImg;

                return { itemName, itemImg };
            }
        };
        const getResult = async () => {
            const primaryResult = await getPrize(prize, rebirthDetails.result, giftDouble);
            const secundaryResult = giftDouble
                ? await getPrize(rebirthDetails.win1, rebirthDetails.result1, giftDouble)
                : null;

            if (primaryResult || secundaryResult) {
                if (primaryResult) {
                    setImg(primaryResult.itemImg);
                    setName(primaryResult.itemName);
                }
                if (secundaryResult) {
                    setName1(secundaryResult.itemName);
                    setImg1(secundaryResult.itemImg);
                }
            }
        };
        getResult();
    }, [rebirthType, giftDouble, prize, rebirthDetails, rebirthDetails.result]);

    return (
        <div className={st.contentContainer}>
            <div className={st.imageContainer}>
                <img className={st.rebirthImage} src={img} alt={`${name}`} />

                <Title size="h2" className={st.title}>
                    {itemNames[name] || name}
                </Title>
            </div>
            {giftDouble && name1 !== '' && (
                <div className={st.imageContainer}>
                    <img className={st.rebirthImage} src={img1} alt={name1} />
                    <Title size="h2" className={st.title}>
                        {itemNames[name1] || name1}
                    </Title>
                </div>
            )}
        </div>
    );
};
export default RebirthPreview;
