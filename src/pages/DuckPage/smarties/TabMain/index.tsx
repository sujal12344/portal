import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { useDuckParams } from '$/hooks/duck';
import { useRouteParams } from '$/hooks/react-router';

import Header from '../../components/Header';
import Statistics from '../../components/Statistics';
import { duckPageRefetchAtom, DuckTabsProps } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import BidsHistory from '../BidsHistory';
import InDuckHunt from '../InDuckHunt';
import InRental from '../InRental';
import InWars from '../InWars';
import OnFarming from '../OnFarming';
import OnFarmingVegg from '../OnFarmingVegg';
import OnSale from '../OnSale';
// import useMarketPrice from '../OnSale/hooks/useMarketPrice';
import st from './TabMain.module.scss';
import { getActions, getStatistics } from './config';
import { useSetRecoilState } from 'recoil';

const TabMain: FC<DuckTabsProps> = ({ data }: DuckTabsProps) => {
    const { nftId } = useRouteParams();
    const { t, i18n } = useTranslation();

    const { inRental, onFarming, onSale, onFarmingVegg, inWars, farmingParams, inHunt, owner } = data;
    const parameters = useDuckParams(data);
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);
    console.log(data);
    // TODO: clean this up properly, for now just define as 0
    // const marketPrice = useMarketPrice();
    const marketPrice = 0;

    if (!data || !parameters) {
        return null;
    }

    return (
        <>
            <Header />
            {inRental && <InRental data={data} />}

            {onFarming && <OnFarming data={data} toClaim={farmingParams?.toClaim} owner={owner} />}

            {onFarmingVegg && <OnFarmingVegg owner={owner} />}

            {onSale && <OnSale owner={data.owner} setTs={setTs} />}

            {inWars && <InWars />}

            {!inRental && inHunt && <InDuckHunt onlyInHunt={data.locks.length === 1} />}
            {!inRental && !onFarming && !onFarmingVegg && !onSale && !inWars && !inHunt && (
                <div className={st.buttonsContainer}>
                    <Title as="h2" size="h3" className={st.title}>
                        {t('duckpage.main_tab.actions.title')}
                    </Title>
                    {getActions({ isOwnedByCurrentAddress, data, marketPrice, nftId, t }).map((item) => {
                        const {
                            hidden,
                            id,
                            color,
                            icon,
                            mod,
                            iconClassName,
                            title: actionTitle,
                            subtitle,
                            href,
                        } = item;

                        if (hidden) {
                            return null;
                        }

                        return (
                            <Button
                                fluid
                                key={id}
                                className={cn(st.btn, mod)}
                                color={color}
                                href={href}
                                size="biggest"
                                startIcon={<img src={icon} alt="" className={st.icon} />}
                                type="icon-rounded"
                                selectionClassName={st.btnSelection}
                                iconClassName={iconClassName}
                            >
                                <div>
                                    <Text className={st.btnContent}>{actionTitle}</Text>
                                    {subtitle && <Text className={st.btnSubtitle}>{subtitle}</Text>}
                                </div>
                            </Button>
                        );
                    })}
                </div>
            )}

            <Statistics rowClassName={st.statisticsRow} items={getStatistics({ data, t, i18n })} />

            <BidsHistory className={st.bidsHistory} />
        </>
    );
};

export default TabMain;
