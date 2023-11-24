import React, { useEffect, useState } from 'react';

import { RebirthProps } from '$shared/types';

import Title from '$/components/common/Title';
import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
import ducksService from '$/services/api/ducks';
import { showErrorMessage } from '$/services/utils';
import { getPerchUrl } from '$/utils/cards';
import turtlesService from '$/services/api/turtles';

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
                return { itemName, itemImg };
            } catch (error) {
                return null;
            }
        };
        const functionsList = [
            (prize) => prizeRebirth(prize, staticsService.get, '_', 'REBIRTH_OUTCOMES'),
            (prize) => prizeRebirth(prize, artefactService.getItemImage, '!', null),
            (prize) => prizeRebirth(prize, getPerchUrl, '_', null),
        ];
        const result = functionsList.find((foo) => foo(prize));
        switch (prize) {
            case 'incubator': {
                const newTurtleId = rebirthDetails?.result;

                if (newTurtleId !== undefined) {
                    turtlesService
                        .getOneTurtleDetails(newTurtleId)
                        .then((oneTurtleDetails) => {
                            itemName = oneTurtleDetails.name;
                            const { turtleDetails } = turtlesService.getTurtleParametersFromGenotype(
                                oneTurtleDetails.name,
                            );
                            itemImg = turtleDetails.image;
                            setName(itemName);
                            setImg(itemImg);
                        })
                        .catch((error) => {
                            showErrorMessage(error);
                        });
                }

                break;
            }
            case 'duck_incubator': {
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
