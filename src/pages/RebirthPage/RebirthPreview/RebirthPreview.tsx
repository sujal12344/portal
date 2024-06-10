import React, { useEffect, useState } from 'react';

import { RebirthProps } from '$shared/types';

import Title from '$/components/common/Title';
import artefactService from '$/services/api/artefact';
import arGlasses from '$/assets/svg/optic-glasses.svg';
import staticsService from '$/services/statics';
import ducksService from '$/services/api/ducks';
import { showErrorMessage } from '$/services/utils';

import st from './RebirthPreview.module.scss';

interface IRebirthPreview {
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
    'ART-FEED50': '+50 Feed Limit',
    'ART-FEED100': '+100 Feed Limit',
    'ART-CROWN': 'Crown',
    'ART-BUILTBODY': 'Built Body',
    'ART-SCEPTER': 'Scepter',
    'ART-SNAKE': 'Snake Pet',
    'ART-ROBODUCK': 'Roboduck Pet',
    'ART-KATANA': 'Katana',
    'ART-MUTARIUM-D': 'Mutarium D',
    'ART-MUTARIUM-G': 'Mutarium G',
};

const RebirthPreview: React.FC<IRebirthPreview> = ({ prize, rebirthDetails, giftDouble }) => {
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

                let itemNamePrize = itemNameArr ? itemNameArr[itemNameArr.length - 1].toUpperCase() : itemNameArr[0];
                try {
                    if (itemNameArr.includes('MUTARIUM-D') || itemNameArr.includes('MUTARIUM-G')) {
                        itemNamePrize = `ART-${itemNamePrize}`;
                    }
                    const itemImg = type ? imageFunction(type, itemNamePrize) : imageFunction(itemNamePrize);
                    console.log('img', itemNamePrize);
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

        const prizeIncubatorRebirth = async (prize, result) => {
            try {
                if (prize === 'incubator') {
                    const newDuckId = result;
                    if (newDuckId !== undefined) {
                        try {
                            const oneDuckDetails = await ducksService.getOneDuckDetails(newDuckId);
                            const { duckDetails } = ducksService.getDuckParametersFromGenotype(oneDuckDetails.name);
                            const itemName = oneDuckDetails.name;
                            const itemImg = duckDetails.image;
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

        const getPrize = async (prize, resultWin, giftDouble) => {
            const functionsList = [
                async (prize) => prizeIncubatorRebirth(prize, resultWin),
                (prize) => prizeDucklingRebirth(prize, giftDouble),
                (prize) => prizeARRebirth(prize),
                (prize) => prizeJackpotRebirth(prize),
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
    }, [giftDouble, prize, rebirthDetails, rebirthDetails.result]);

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
