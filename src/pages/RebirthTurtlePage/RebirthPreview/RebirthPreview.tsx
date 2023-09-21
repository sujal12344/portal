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

        switch (prize) {
            case 'beach_R': {
                itemName = 'BEACH_R';
                itemImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_R');
                break;
            }
            case 'beach_S': {
                itemName = 'BEACH_S';
                itemImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_S');
                break;
            }
            case 'beach_D': {
                itemName = 'BEACH_D';
                itemImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_D');
                break;
            }
            case 'beach_G': {
                itemName = 'BEACH_G';
                itemImg = staticsService.get('REBIRTH_OUTCOMES', 'BEACH_G');
                break;
            }
            case 'item!ART-FEED10': {
                itemName = 'ART-FEED10';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-FEED100': {
                itemName = 'ART-FEED100';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-FIRE_ARMOUR': {
                itemName = 'ART-FIRE_ARMOUR';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-FIRE_SHIELD': {
                itemName = 'ART-FIRE_SHIELD';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-FIRE_TAIL': {
                itemName = 'ART-FIRE_TAIL';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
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
                const color = prize.split('_')[1];
                itemName = `Perch ${color}`;
                itemImg = getPerchUrl(color);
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
