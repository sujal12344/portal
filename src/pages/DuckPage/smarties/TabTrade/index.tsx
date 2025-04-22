import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath, useLocation } from 'react-router';
import { Navigate, useParams } from 'react-router-dom';

import { convertMarketplaceFee } from '$shared/domain/marketplace';

import TabsMenu from '$/components/TabsMenu';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';

import { BulletListItem } from '../../components/BulletList';
import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import Marketplace from '../Marketplace';
import st from './TabTrade.module.scss';
import { TABS } from './config';
import ETabs from './types';
import { duckPageRefetchAtom } from '../../config';
import { IDuckDetailsLocked } from '$shared/types/ducks';

const TabTrade: FC<{ data: IDuckDetailsLocked }> = ({ data }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const { owner } = data;
    const isDuck = pathname.includes('duck');

    const { data: feeAmount } = useOracleStaticValue('marketPlaceFee');

    const [currentTab, setCurrentTab] = useState<ETabs>(ETabs.MARKETPLACE);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);

    if (!isOwnedByCurrentAddress) {
        return (
            <Navigate
                to={
                    isDuck
                        ? generatePath(ROUTES.DUCK, { nftId: nftId ?? '', tab: EDuckTabs.MAIN })
                        : generatePath(ROUTES.TURTLE, { nftId: nftId ?? '', tab: ETurtleTabs.MAIN })
                }
            />
        );
    }

    return (
        <>
            <Header title={t('duckpage.trade_tab.title')} titleClassName={st.mainTitle}>
                <TabsMenu
                    className={st.tabs}
                    tabClassName={st.tab}
                    items={TABS}
                    current={currentTab}
                    onChange={setCurrentTab}
                />
            </Header>

            <ul className={st.list}>
                <BulletListItem>
                    <Trans key="1" i18nKey={`duckpage.trade_tab.${currentTab}.instruction.text_1`} />
                </BulletListItem>
                <BulletListItem>
                    <Trans key="1" i18nKey={`duckpage.trade_tab.${currentTab}.instruction.text_2`} />
                </BulletListItem>
                <BulletListItem>
                    <Trans
                        key="1"
                        i18nKey={`duckpage.trade_tab.${currentTab}.instruction.text_3`}
                        values={{ feeAmount: convertMarketplaceFee(feeAmount) }}
                    />
                </BulletListItem>
            </ul>

            <LockedIfBusy data={data}>
                {currentTab === ETabs.MARKETPLACE && <Marketplace refetchAtom={duckPageRefetchAtom} />}
            </LockedIfBusy>
        </>
    );
};

export default TabTrade;
