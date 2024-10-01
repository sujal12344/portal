import { FC, useState } from 'react';
import { Redirect, useParams } from 'react-router-dom';
import { generatePath, useLocation } from 'react-router';
import { Trans, useTranslation } from 'react-i18next';

import { convertMarketplaceFee } from '$shared/domain/marketplace';

import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import TabsMenu from '$/components/TabsMenu';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { ETurtleTabs } from '$/types/turtle';

import Header from '../../components/Header';
import { BulletListItem } from '../../components/BulletList';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import Opensea from '../Opensea';
import Marketplace from '../Marketplace';
import { TABS } from './config';
import ETabs from './types';
import st from './TabTrade.module.scss';

const TabTrade: FC<{ owner: string }> = ({ owner }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');

    const { data: feeAmount } = useOracleStaticValue('marketPlaceFee');

    const [currentTab, setCurrentTab] = useState<ETabs>(ETabs.MARKETPLACE);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);

    if (!isOwnedByCurrentAddress) {
        return (
            <Redirect
                to={
                    isDuck
                        ? generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                        : generatePath(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN })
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

            <LockedIfBusy>
                {currentTab === ETabs.MARKETPLACE && <Marketplace />}
                {currentTab === ETabs.OPENSEA && <Opensea owner={owner} />}
            </LockedIfBusy>
        </>
    );
};

export default TabTrade;
