import React, { useEffect, useState } from 'react';

import { RebirthProps } from '$shared/types';

import Title from '$/components/common/Title';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
import ducksService from '$/services/api/ducks';
import { showErrorMessage } from '$/services/utils';
import { getBeachUrl, getPerchUrl } from '$/utils/cards';
import turtlesService from '$/services/api/turtles';

import st from './RebirthPreview.module.scss';

interface IRebirthPreview {
    prize: string;
    rebirthDetails: RebirthProps;
    giftDouble?: boolean;
}

const formatName = (name: string): string => {
    if (name.includes('ART-FEED')) {
        return name.replace('ART-FEED', 'FEED ');
    }

    if (name.includes('-')) {
        const withoutPrefix = name.substring(name.indexOf('-') + 1);

        const formatted = withoutPrefix.replace(/_/g, ' ');

        return formatted;
    }

    return name;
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
                const itemName = itemNameArr ? itemNameArr[itemNameArr.length - 1].toUpperCase() : itemNameArr[0];
                const name = formatName(itemName);
                try {
                    const nameImg = itemName.includes('ART-') ? itemName : `ART-${itemName}`;
                    const itemImg = type ? imageFunction(type, nameImg) : imageFunction(nameImg);
                    return { itemName: name, itemImg };
                } catch (error) {
                    return null;
                }
            }
            return null;
        };
        const prizeStakeItem = (prize) => {
            if (prize) {
                const itemNameArr = prize.split('_');
                try {
                    if (itemNameArr[0].toUpperCase() === 'BEACH') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getBeachUrl(itemNameArr[itemNameArr.length - 1]);
                        return { itemName, itemImg };
                    }
                    if (itemNameArr[0].toUpperCase() === 'PERCH') {
                        itemName = itemNameArr?.join(' ')?.toUpperCase() ?? prize.toUpperCase();
                        itemImg = getPerchUrl(itemNameArr[itemNameArr.length - 1]);
                        return { itemName, itemImg };
                    }
                    return null;
                } catch (error) {
                    return null;
                }
            }
            return null;
        };

        const prizeJackpot = (win) => {
            try {
                if (win === 'jackpot') {
                    itemName = `Turtle XMAS JACKPOT`;
                    itemImg = ducksService.getDuckImage('TRTL-WWWWXMAS-JU');
                    return { itemName, itemImg };
                }
                return null;
            } catch (error) {
                return null;
            }
        };
        const prizeIncubator = async (prize, result) => {
            if (prize === 'incubator') {
                try {
                    const newTurtleId = result;
                    if (newTurtleId !== undefined) {
                        const oneTurtleDetails = await turtlesService.getOneAnimalDetails(newTurtleId);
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

        const prizeDuckIncubator = async (prize, result) => {
            try {
                if (prize === 'duck_incubator') {
                    const newDuckId = result;
                    if (newDuckId !== undefined) {
                        try {
                            const oneDuckDetails = await ducksService.getOneDuckDetailsV2(newDuckId);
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
        const getPrize = async (prize, resultWin) => {
            const functionsList = [
                async (prize) => prizeJackpot(prize),
                async (prize) => prizeIncubator(prize, resultWin),
                async (prize) => prizeDuckIncubator(prize, resultWin),
                async (prize) => prizeStakeItem(prize),
                async (prize) => prizeRebirth(prize, staticsService.get, '_', 'REBIRTH_OUTCOMES'),
                async (prize) => prizeRebirth(prize, artefactService.getItemImage, '!', null),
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
            const win1 = rebirthDetails.win1;
            const result1 = rebirthDetails.result1;
            const primaryResult = await getPrize(prize, rebirthDetails.result);
            const secundaryResult = giftDouble ? await getPrize(win1, result1) : null;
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

                <Title size="h4" className={st.title}>
                    {name}
                </Title>
            </div>
            {giftDouble && name1 !== '' && (
                <div className={st.imageContainer}>
                    <img className={st.rebirthImage} src={img1} alt={`${name1}`} />

                    <Title size="h4" className={st.title}>
                        {name1}
                    </Title>
                </div>
            )}
        </div>
    );
};
export default RebirthPreview;
