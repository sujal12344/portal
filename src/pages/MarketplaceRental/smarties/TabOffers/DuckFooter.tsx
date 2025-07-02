import dayjs from 'dayjs';
import { Trans } from 'react-i18next';

import { ONE_DAY } from '$shared/constants';
import { ICachedMarketplaceDuckV2, RentalDuckStatus, RentalplaceView } from '$shared/types/marketplaces';

import { DATE_EUROPE, ROUTES } from '$/constants';
import CardFooterButton from '$/pages/Marketplace/components/CardFooterButton';
import { EDuckTabs, TDuckCardFooter } from '$/types/duck';
import getUrl from '$/utils/getUrl';

import st from './TabOffers.module.scss';

interface DuckFooterProps {
    item: ICachedMarketplaceDuckV2;
    onRent: (duck: ICachedMarketplaceDuckV2) => void;
    onClaimBack: (duckId: string) => void;
    activeTab: RentalplaceView;
}

const DuckFooter = ({ activeTab, item, onRent, onClaimBack }: DuckFooterProps): TDuckCardFooter => {
    const { assetId, rewardRatio, lockDuration, status, rentedAt } = item as ICachedMarketplaceDuckV2;

    const to = getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });

    const getButtonText = () => {
        if (activeTab === RentalplaceView.MY_DUCKS) {
            if (status === RentalDuckStatus.RENTED) {
                return (
                    <Trans
                        ns="MarketplaceRentalPage"
                        i18nKey="card_button.rentedUntil"
                        values={{
                            rentedUntil: dayjs(rentedAt).add(lockDuration, 'milliseconds').format(DATE_EUROPE),
                        }}
                    />
                );
            }
            return <Trans ns="MarketplaceRentalPage" i18nKey="card_button.claim_back" />;
        }

        if (activeTab === RentalplaceView.OFFERS) {
            return <Trans ns="MarketplaceRentalPage" i18nKey="card_button.rent" />;
        }
    };

    return {
        disabled: false,
        buttonClassName: st.btn,
        className: st.footer,
        text: (
            <CardFooterButton
                leftText
                topTextClassName={st.duckHuntTopText}
                topText={
                    <span className={st.duckHuntTotal}>
                        <Trans ns="MarketplaceRentalPage" i18nKey="card_button.reward_you_get" />
                    </span>
                }
            >
                {rewardRatio}%
            </CardFooterButton>
        ),
        secondButton: {
            to,
            text: (
                <CardFooterButton
                    leftText
                    topText={<Trans ns="MarketplaceRentalPage" i18nKey="card_button.lock_time" />}
                >
                    {lockDuration / ONE_DAY} Days
                </CardFooterButton>
            ),
        },
        bottomButton: {
            to,
            text: <CardFooterButton topTextClassName={st.rentButton} centerText topText={getButtonText()} />,
            onClick: () =>
                activeTab === RentalplaceView.OFFERS
                    ? onRent(item)
                    : status !== RentalDuckStatus.RENTED && onClaimBack(item.assetId),
        },
    };
};

export default DuckFooter;
