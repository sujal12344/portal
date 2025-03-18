import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import ROUTES from '$/constants/routes';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import useFetchAnimalOnRental from '$/hooks/animals/useFetchAnimalOnRental';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useTurtleDetailsV2 } from '$/hooks/turtle';
import useAuth from '$/hooks/useAuth';
import { EAnimalTabs } from '$/types/animal';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';

import ContentBlock from '../../components/ContentBlock';
import Statistics from '../../components/Statistics';
import { useBids } from '../../hooks';
import Bids from '../Bids';
import st from './OnSale.module.scss';
import { getStatistics } from './config';
import { useOnSaleHandlers } from './hooks';

const OnSale: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { userAddress } = useAuth();
    const { t } = useTranslation();

    const { pathname } = useLocation();
    const animalType = pathname.split('/')[1].toUpperCase() as AnimalType;

    const { data: duckData } = useDuckDetailsV2(animalType === AnimalType.DUCKS ? (nftId ?? '') : '');
    const { data: turtleData } = useTurtleDetailsV2(animalType === AnimalType.TURTLES ? (nftId ?? '') : '');
    const { data: animalData } = useAnimalDetailsV2(
        animalType === AnimalType.CANINES || animalType === AnimalType.FELINES ? (nftId ?? '') : '',
        animalType,
    );
    const onSale = duckData?.onSale || turtleData?.onSale || animalData?.onSale;
    const { data: rentalData } = useFetchAnimalOnRental(onSale && nftId ? nftId : '');

    let data;
    let description;
    let tab;

    switch (animalType) {
        case AnimalType.DUCKS:
            data = duckData;
            description = '';
            tab = EDuckTabs.MAKE_A_BID;
            break;
        case AnimalType.TURTLES:
            data = turtleData;
            description = '';
            tab = ETurtleTabs.MAKE_A_BID;
            break;
        case AnimalType.CANINES:
        case AnimalType.FELINES:
            data = animalData;
            description = '';
            tab = EAnimalTabs.MAKE_A_BID;
            break;
    }
    const { isBids, bidsCount, highestBidValue } = useBids();
    const { handleRemove, handleAcceptHighestBid, handleInstantBuy } = useOnSaleHandlers();
    const owner = duckData?.owner || turtleData?.owner || animalData?.owner;
    const isOwnedByCurrentAddress = userAddress === owner;

    if (!data) {
        return null;
    }

    return (
        <div className={st.content}>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.main_tab.on_sale.title')}
            </Title>

            <ContentBlock>
                <Statistics
                    items={getStatistics({ isOwnedByCurrentAddress, bidsCount, highestBidValue, data: rentalData, t })}
                />

                {description && <p className={st.description}>{description}</p>}
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <>
                    {isBids && (
                        <Button fluid className={st.btn} size="big" onClick={handleAcceptHighestBid}>
                            {t('duckpage.main_tab.on_sale.accept_bid_btn')}
                        </Button>
                    )}

                    <Button
                        fluid
                        className={st.btn}
                        size="big"
                        color={isBids ? 'darkGray' : 'default'}
                        onClick={handleRemove}
                    >
                        {t('duckpage.main_tab.on_sale.remove_btn')}
                    </Button>
                </>
            )}

            {!isOwnedByCurrentAddress && (
                <>
                    <Bids />

                    <Button
                        fluid
                        className={st.btn}
                        size="big"
                        href={
                            animalType === AnimalType.DUCKS
                                ? getUrl(ROUTES.DUCK, { nftId, tab })
                                : getUrl(ROUTES[animalType.toUpperCase()], { nftId, tab })
                        }
                    >
                        {t('duckpage.main_tab.on_sale.make_a_bid_btn')}
                    </Button>

                    <Button fluid className={st.btn} size="big" onClick={handleInstantBuy}>
                        {t('duckpage.main_tab.on_sale.buy_now_btn')}
                    </Button>
                </>
            )}
        </div>
    );
};

export default OnSale;
