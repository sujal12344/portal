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
}

const RebirthPreview: React.FC<IRebirthPreview> = ({ prize, rebirthDetails }) => {
    const [name, setName] = useState('');
    const [img, setImg] = useState('');
    useEffect(() => {
        let itemName = '';
        let itemImg = '';
        const prizeRebirth = (prize, imageFunction, char, type) => {
            const itemNameArr = prize.split(char);
            const itemName = itemNameArr ? itemNameArr[itemNameArr.length - 1].toUpperCase() : itemNameArr[0];
            try {
                const itemImg = type ? imageFunction(type, itemName) : imageFunction(itemName);
                if (itemImg === '' || itemImg === undefined) {
                    return null;
                }
                return { itemName, itemImg };
            } catch (error) {
                return null;
            }
        };
        const prizeDucklingRebirth = (prize) => {
            const itemNameArr = prize.split('_');
            try {
                if (parseInt(itemNameArr[itemNameArr.length - 1], 10) < 3) {
                    itemName = `${itemNameArr[0]} $SPICE ${itemNameArr[itemNameArr.length - 1]}`;
                    itemImg = `ducks/ducklings/duckling-1.svg`;
                    return { itemName, itemImg };
                }
                if (
                    parseInt(itemNameArr[itemNameArr.length - 1], 10) > 3 &&
                    parseInt(itemNameArr[itemNameArr.length - 1], 10) < 11
                ) {
                    itemName = `${itemNameArr[0]} $SPICE ${itemNameArr[itemNameArr.length - 1]}`;
                    itemImg = `ducks/ducklings/duckling-2.svg`;
                    return { itemName, itemImg };
                }
                if (parseInt(itemNameArr[itemNameArr.length - 1], 10) > 11) {
                    itemName = `${itemNameArr[0]} $SPICE ${itemNameArr[itemNameArr.length - 1]}`;
                    itemImg = `ducks/ducklings/duckling-3.svg`;
                    return { itemName, itemImg };
                }
                return null;
            } catch (error) {
                return null;
            }
        };

        const functionsList = [
            (prize) => prizeDucklingRebirth(prize),
            (prize) => prizeRebirth(prize, staticsService.get, '_', 'REBIRTH_OUTCOMES'),
            (prize) => prizeRebirth(prize, artefactService.getItemImage, '!', null),
            (prize) => prizeRebirth(prize, staticsService.get, null, 'REBIRTH_OUTCOMES'),
        ];
        const result = functionsList.find((foo) => foo(prize));
        switch (prize) {
            case 'ar': {
                itemName = 'AR glasses';
                itemImg = arGlasses;
                break;
            }
            case 'incubator': {
                const newDuckId = rebirthDetails?.result;

                if (newDuckId !== undefined) {
                    ducksService
                        .getOneDuckDetails(newDuckId)
                        .then((oneDuckDetails) => {
                            itemName = oneDuckDetails.name;
                            const { duckDetails } = ducksService.getDuckParametersFromGenotype(oneDuckDetails.name);
                            itemImg = duckDetails.image;
                            setName(itemName);
                            setImg(itemImg);
                        })
                        .catch((error) => {
                            showErrorMessage(error);
                        });
                }

                break;
            }
            case 'phoenix': {
                const xmas = false;
                itemName = xmas ? 'Xmas Jackpot' : 'Phoenix';
                itemImg = xmas
                    ? ducksService.getJackpotImage('DUCK-WWWWXMAS-JU')
                    : staticsService.get('REBIRTH_OUTCOMES', 'PHOENIX');
                break;
            }
            default: {
                const resultObject = result?.(prize);
                if (resultObject) {
                    itemName = resultObject.itemName;
                    itemImg = resultObject.itemImg;
                }
            }
        }
        if (prize !== 'incubator') {
            setName(itemName);
            setImg(itemImg);
        }
    }, [prize, rebirthDetails?.result]);

    return (
        <div className={st.imageContainer}>
            <img className={st.rebirthImage} src={img} alt={`${name}`} />

            <Title size="h2" className={st.title}>
                {name}
            </Title>
        </div>
    );
};
export default RebirthPreview;
