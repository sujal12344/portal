import { ChangeEvent, useCallback, useMemo } from 'react';
import { Trans } from 'react-i18next';
import { useRecoilState, useRecoilValue } from 'recoil';

import { toEggs } from '$shared/domain/amounts';
import { assertInt, int } from '$shared/utils';

import { useEggBalance } from '$/hooks/balances';

import Labeled from './components/Labeled';
import useCurrentAuctionBids from './hooks/useCurrentAuctionBids';
import usePageData from './hooks/usePageData';
import { bidPriceAtom, bidPriceInvalidAtom, initialPriceInvalidAtom } from './state/form-elements';
import { disabledBidPriceAtom } from './state/view-states';
import { fixedCurrency, getHighestBidAmount } from './utils';
import { CryptoCurrencyType } from '$shared/types';

const PlaceBidPanel = (): JSX.Element => {
    const { artefact: item } = usePageData();
    const { data: eggBalance = int(0) } = useEggBalance();
    const currentAuctionOpenBids = useCurrentAuctionBids({ status: 'open' });
    const startPrice = useMemo(() => assertInt(item?.auction?.startPrice, 0), [item?.auction?.startPrice]);

    const initialPriceInvalid = useRecoilValue(initialPriceInvalidAtom);
    const [bidPrice, setBidPrice] = useRecoilState(bidPriceAtom);
    const [bidPriceInvalid, setBidPriceInvalid] = useRecoilState(bidPriceInvalidAtom);
    const disabledBidPrice = useRecoilValue(disabledBidPriceAtom);
    const changeBidPrice = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            const { value } = e.target;

            setBidPrice(value.replace(',', '.'));
            setBidPriceInvalid(false);
        },
        [setBidPrice, setBidPriceInvalid],
    );

    const itemTitleKey = `${item?.name.replaceAll('-', '_')?.toLowerCase()}.title`;
    return (
        <div className="main-info">
            <div className="main-info__header">
                <h2 className="main-info__title">
                    <Trans ns="MarketplacePage" i18nKey="duck_item.place_bid" />
                </h2>
            </div>
            <div className="main-info__address">
                <Trans i18nKey="common.for" /> <Trans i18nKey={itemTitleKey} ns="ArtefactsTypes" />
            </div>
            <div className="send-block">
                <label htmlFor="bid">
                    <Trans ns="MarketplacePage" i18nKey="duck_item.your_bid" />
                </label>
                <div className="input-group">
                    <input
                        type="number"
                        placeholder="10,00000000"
                        id="bid"
                        autoComplete="false"
                        className={`form-control send-block__recipient-address with-waves ${
                            bidPriceInvalid ? 'is-invalid' : ''
                        }`}
                        disabled={disabledBidPrice}
                        onChange={changeBidPrice}
                        step="0.01"
                        min={0}
                        value={bidPrice}
                        aria-describedby="bid-price-helper"
                        name="bidPrice"
                    />
                    <div className={`input-group-append ${initialPriceInvalid ? 'is-invalid' : ''}`}>
                        <span className="input-group-text">{item?.auction?.currency}</span>
                    </div>
                </div>

                <Labeled
                    ns="MarketplacePage"
                    i18nKey="duck_item.highest_bid"
                    value={
                        getHighestBidAmount(
                            currentAuctionOpenBids,
                            (item?.auction?.currency as CryptoCurrencyType | undefined) ?? 'WAVES',
                        ) ?? '–'
                    }
                />
                <Labeled
                    ns="MarketplacePage"
                    i18nKey="duck_item.initial_price"
                    value={fixedCurrency(
                        toEggs(startPrice),
                        (item?.auction?.currency as CryptoCurrencyType | undefined) ?? 'WAVES',
                    )}
                />
                <Labeled
                    i18nKey="buy_perch.your_balance"
                    ns="PortfolioPage"
                    value={fixedCurrency(toEggs(eggBalance), 'EGG')}
                />
                <Labeled i18nKey="common.transaction_fee" value={fixedCurrency(0.005, 'WAVES')} />
            </div>
        </div>
    );
};

export default PlaceBidPanel;
