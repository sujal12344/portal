import { FC } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

import { useDuckDetails } from '$/hooks/duck';
import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { EDuckTabs } from '$/types/duck';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useTurtleDetails } from '$/hooks/turtle';
import { ETurtleTabs } from '$/types/turtle';
import { useAnimalDetails } from '$/hooks/animals';
import useAuth from '$/hooks/useAuth';
import { EAnimalTabs } from '$/types/animal';

import Bids from '../Bids';
import Statistics from '../../components/Statistics';
import ContentBlock from '../../components/ContentBlock';
import { useBids } from '../../hooks';
import { useOnSaleHandlers } from './hooks';
import { getStatistics } from './config';
import st from './OnSale.module.scss';

const OnSale: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { userAddress } = useAuth();
    const { t } = useTranslation();

    const { pathname } = useLocation();

    const animalType = pathname.split('/')[1];

    const { data: duckData, data: { description: duckDescription, owner: duckOwner } = {} } = useDuckDetails(
        animalType === 'duck' ? nftId : '',
    );
    const { data: turtleData, data: { description: turtleDescription, owner: turtleOwner } = {} } = useTurtleDetails(
        animalType === 'turtle' ? '' : nftId,
    );
    const { data: animalData, data: { description: animalDescription, owner: animalOwner } = {} } = useAnimalDetails(
        animalType === 'duck' || animalType === 'turtle' ? '' : nftId,
        animalType.toUpperCase() as AnimalType,
    );

    let data;
    let description;
    let tab;

    switch (true) {
        case animalType === 'duck':
            data = duckData;
            description = duckDescription;
            tab = EDuckTabs.MAKE_A_BID;
            break;
        case animalType === 'turtle':
            data = turtleData;
            description = turtleDescription;
            tab = ETurtleTabs.MAKE_A_BID;
            break;
        case animalType === 'canine' || animalType === 'feline':
            data = animalData;
            description = animalDescription;
            tab = EAnimalTabs.MAKE_A_BID;
            break;
    }

    const { isBids, bidsCount, highestBidValue } = useBids();
    const { handleRemove, handleAcceptHighestBid, handleInstantBuy } = useOnSaleHandlers();

    let isOwnedByCurrentAddress = false;
    switch (true) {
        case duckOwner && userAddress === duckOwner:
            isOwnedByCurrentAddress = true;
            break;
        case turtleOwner && userAddress === turtleOwner:
            isOwnedByCurrentAddress = true;
            break;
        case animalOwner && userAddress === animalOwner:
            isOwnedByCurrentAddress = true;
            break;
    }

    if (!data) {
        return null;
    }

    return (
        <div className={st.content}>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.main_tab.on_sale.title')}
            </Title>

            <ContentBlock>
                <Statistics items={getStatistics({ isOwnedByCurrentAddress, bidsCount, highestBidValue, data, t })} />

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
                            animalType === 'duck'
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
