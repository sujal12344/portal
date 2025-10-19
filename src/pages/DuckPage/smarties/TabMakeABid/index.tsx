import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import Input from '$/components/common/Input';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import { useEggBalance, useWavesBalance } from '$/hooks/balances';

import ContentBlock from '../../components/ContentBlock';
import Header from '../../components/Header';
import Statistics from '../../components/Statistics';
import { useBids } from '../../hooks';
import st from './TabMakeABid.module.scss';
import getStatisticsItems from './config';
import { useMakeABidHandlers, useMakeBid } from './hooks';
import { WAVES_DECIMALS } from '$shared/constants';
import { useOnSaleHandlers } from '../OnSale/hooks';
import { SetterOrUpdater } from 'recoil';

interface PropsTabMakeABid {
    animal: AnimalType;
    setTs: SetterOrUpdater<number | undefined>;
}

const TabMakeABid: FC<PropsTabMakeABid> = ({ animal, setTs }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'MarketplacePage', 'PortfolioPage', 'translations']);

    const { highestBidValue } = useBids();

    const { data } = useAnimalDetailsV2(nftId as string, animal);

    const { data: eggBalance } = useEggBalance();
    const { data: wavesBalance } = useWavesBalance();
    const { handleInstantBuy } = useOnSaleHandlers(setTs);
    const { bid, disabled, invalid, setBid } = useMakeBid();
    const { handleMakeBid } = useMakeABidHandlers({ bid, animalType: animal });
    const canInstantBuy = data?.auction?.instantPrice && Number(bid) * WAVES_DECIMALS >= data.auction.instantPrice;

    return (
        <>
            <Header title={t('duck_item.place_bid', { ns: 'MarketplacePage' })} titleClassName={st.title}>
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
                label={t('duck_item.your_bid', { ns: 'MarketplacePage' })}
                name="bid"
                state={invalid ? 'invalid' : 'default'}
                value={canInstantBuy ? String(Number(data.auction?.instantPrice) / WAVES_DECIMALS) : String(bid)}
                onChange={setBid}
            />

            <Button
                fluid
                disabled={disabled}
                size="big"
                className={st.field}
                onClick={canInstantBuy ? handleInstantBuy : handleMakeBid}
            >
                {t(canInstantBuy ? 'main_tab.on_sale.buy_now_btn' : 'main_tab.on_sale.make_a_bid_btn', {
                    ns: 'AnimalPage',
                })}
            </Button>
        </>
    );
};

export default TabMakeABid;
