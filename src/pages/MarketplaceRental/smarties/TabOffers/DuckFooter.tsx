import { Trans } from 'react-i18next';
import dayjs from 'dayjs';

import { ICachedMarketplaceDuck } from '$shared/types';
import { ONE_DAY } from '$shared/constants';
import { RentalDuckStatus, RentalplaceView } from '$shared/types/marketplaces';

import CardFooterButton from '$/pages/Marketplace/components/CardFooterButton';
import { EDuckTabs, TDuckCardFooter } from '$/types/duck';
import { DATE_EUROPE, ROUTES } from '$/constants';
import getUrl from '$/utils/getUrl';

import st from './TabOffers.module.scss';

interface DuckFooterProps {
    item: ICachedMarketplaceDuck;
    onRent: (duck: ICachedMarketplaceDuck) => void;
    onClaimBack: (duckId: string) => void;
    activeTab: RentalplaceView;
}

const DuckFooter = ({ activeTab, item, onRent, onClaimBack }: DuckFooterProps): TDuckCardFooter => {
    const { assetId, rewardRatio, lockDuration, status, rentedAt } = item as ICachedMarketplaceDuck;

    const to = getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });

    const getButtonText = () => {
        if (activeTab === RentalplaceView.MY_DUCKS) {
            if (status === RentalDuckStatus.RENTED) {
                return (
                    <Trans
                        i18nKey="marketplace_rental.card_button.rentedUntil"
                        values={{
                            rentedUntil: dayjs(rentedAt).add(lockDuration, 'milliseconds').format(DATE_EUROPE),
                        }}
                    />
                );
            }
            return <Trans i18nKey="marketplace_rental.card_button.claim_back" />;
        }

        if (activeTab === RentalplaceView.OFFERS) {
            return <Trans i18nKey="marketplace_rental.card_button.rent" />;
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
                        <Trans i18nKey="marketplace_rental.card_button.reward_you_get" />
                    </span>
                }
            >
                {rewardRatio}%
            </CardFooterButton>
        ),
        secondButton: {
            to,
            text: (
                <CardFooterButton leftText topText={<Trans i18nKey="marketplace_rental.card_button.lock_time" />}>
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
