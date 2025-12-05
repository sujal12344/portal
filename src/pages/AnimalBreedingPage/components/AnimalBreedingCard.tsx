import { Dispatch, SetStateAction, useCallback, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { singularize } from '$shared/utils';

import { CardTemplate } from '$/components/Cards/Card';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import AnimalCard from './AnimalCard';
import getCardShadow from '../utils/getCardShadow';

type AnimalBreedingCardProps = {
    path: string;
    selectedAnimal;
    shelf: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setSelectedAnimal: Dispatch<SetStateAction<any>>;
};

const AnimalBreedingCard = ({
    path,
    selectedAnimal,
    setSelectedAnimal,
    shelf,
}: AnimalBreedingCardProps): JSX.Element => {
    const { setOpenAnimalModal, setSelectedShelf } = useContext(breedingContext);
    const { t } = useTranslation('AnimalBreedingPage');

    const onSelectAnimal = useCallback(() => {
        setOpenAnimalModal(true);
        setSelectedShelf(shelf);
    }, [setOpenAnimalModal, setSelectedShelf, shelf]);

    const { buttonText, cardTemplateImage, cardTemplateClassName } = getCardShadow(path, shelf, t);

    const footerParam = {
        text: buttonText,
        onClick: onSelectAnimal,
    };

    useEffect(() => {
        setSelectedAnimal(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    return (
        <>
            {selectedAnimal ? (
                <AnimalCard animal={selectedAnimal} selectAnimal={onSelectAnimal} text={buttonText} />
            ) : (
                <CardTemplate
                    isAuth
                    background="#444955"
                    cover={<img src={cardTemplateImage} alt={`${singularize(path)}`} />}
                    footer={footerParam}
                    className={cn(st.card, cardTemplateClassName, 'breeding-page-card-template-event', {
                        [st.scaledCard]: path === 'mutants' && shelf === 2,
                        [st.canineCard]: path === 'canines',
                        [st.felineCard]: path === 'felines',
                        [st.eagleCard]: path === 'eagles',
                        [st.bullCard]: path === 'bulls',
                    })}
                />
            )}
        </>
    );
};

export default AnimalBreedingCard;
