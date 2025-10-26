import { Animal } from '$/components/Cards';
import CardsContainer from '$/components/Cards/CardsContainer';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { IAnimalDetailsV2 } from '$shared/types/animals';
import { FC, memo } from 'react';
import { useTranslation } from 'react-i18next';
import st from '../../Marketplace/smarties/TabOffers/TabOffers.module.scss';

interface JackpotGridProps {
    cards: IAnimalDetailsV2[];
}

const JackpotGrid: FC<JackpotGridProps> = ({ cards }) => {
    const { t } = useTranslation('JackpotPage');

    return (
        <CardsContainer className={st.cardsContainer}>
            {cards.map((jackpot) => (
                <Animal
                    key={jackpot.assetId}
                    params={jackpot}
                    animalType={ANIMAL_TYPE_BY_PREFIX[jackpot.type]}
                    buttonText={t('details_label')}
                />
            ))}
        </CardsContainer>
    );
};

export default memo(JackpotGrid);
