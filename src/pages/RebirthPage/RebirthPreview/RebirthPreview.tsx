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

        switch (prize) {
            case 'item_ART-FREEGENE': {
                itemName = 'ART-FREEGENE';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-SNAKE': {
                itemName = 'ART-SNAKE';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-KATANA': {
                itemName = 'ART-KATANA';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-ROBODUCK': {
                itemName = 'ART-ROBODUCK';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-CROWN': {
                itemName = 'ART-CROWN';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-SCEPTER': {
                itemName = 'ART-SCEPTER';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-BUILTBODY': {
                itemName = 'ART-BUILTBODY';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-FEED10': {
                itemName = 'ART-FEED10';
                itemImg = artefactService.getItemImage(itemName);
                break;
            }
            case 'item!ART-FEED50': {
                itemName = 'ART-FEED50';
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
            case 'phoenix': {
                itemName = 'Phoenix';
                itemImg = staticsService.get('REBIRTH_OUTCOMES', 'PHOENIX');
                break;
            }
            case 'duckling_2': {
                itemName = 'Duckling 2 $SPICE';
                itemImg = 'ducks/ducklings/duckling-1.svg';
                break;
            }
            case 'duckling_10': {
                itemName = 'Duckling 10 $SPICE';
                itemImg = 'ducks/ducklings/duckling-2.svg';
                break;
            }
            case 'duckling_20': {
                itemName = 'Duckling 20 $SPICE';
                itemImg = 'ducks/ducklings/duckling-3.svg';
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
            default: {
                itemName = 'AR glasses';
                itemImg = arGlasses;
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
