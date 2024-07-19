import { FC } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

import { useDuckDetails } from '$/hooks/duck';
import { useEggBalance, useWavesBalance } from '$/hooks/balances';
import Input from '$/components/common/Input';
import Button from '$/components/common/Button';
import useTurtleDetails from '$/hooks/turtle/useTurtleDetails';
import { useAnimalDetails } from '$/hooks/animals';

import Header from '../../components/Header';
import Statistics from '../../components/Statistics';
import ContentBlock from '../../components/ContentBlock';
import { useBids } from '../../hooks';
import { useMakeABidHandlers, useMakeBid } from './hooks';
import getStatisticsItems from './config';
import st from './TabMakeABid.module.scss';

interface PropsTabMakeABid {
    animal?: AnimalType;
}

const TabMakeABid: FC<PropsTabMakeABid> = ({ animal }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { highestBidValue } = useBids();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');

    const { data: duckDetails } = useDuckDetails(isDuck ? nftId : '');
    const { data: turtleDetails } = useTurtleDetails(isDuck ? '' : nftId);
    const { data: animalDetails } = useAnimalDetails(nftId, animal || AnimalType.CANINES);

    let data = isDuck ? duckDetails : turtleDetails;

    if (animalDetails && animal) {
        data = animalDetails;
    }

    const { data: eggBalance } = useEggBalance();
    const { data: wavesBalance } = useWavesBalance();

    const { bid, disabled, invalid, setBid } = useMakeBid();
    const { handleMakeBid } = useMakeABidHandlers({ bid });

    return (
        <>
            <Header title={t('marketplace.duck_item.place_bid')} titleClassName={st.title}>
                <ContentBlock>
                    <Statistics
                        items={getStatisticsItems({
                            data,
                            eggBalance,
                            highestBidValue,
                            wavesBalance,
                            t,
                        })}
                    />
                </ContentBlock>
            </Header>

            <Input
                className={st.field}
                type="number"
                label={t('marketplace.duck_item.your_bid')}
                name="bid"
                state={invalid ? 'invalid' : 'default'}
                value={String(bid)}
                onChange={setBid}
            />

            <Button fluid disabled={disabled} size="big" className={st.field} onClick={handleMakeBid}>
                {t('duckpage.main_tab.on_sale.make_a_bid_btn')}
            </Button>
        </>
    );
};

export default TabMakeABid;
