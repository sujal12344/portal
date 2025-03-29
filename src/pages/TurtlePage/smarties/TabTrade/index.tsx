import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath, useLocation } from 'react-router';
import { Navigate, useParams } from 'react-router-dom';

import { convertMarketplaceFee } from '$shared/domain/marketplace';

import TabsMenu from '$/components/TabsMenu';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { BulletListItem } from '$/pages/DuckPage/components/BulletList';
import Header from '$/pages/DuckPage/components/Header';
import LockedIfBusy from '$/pages/DuckPage/components/LockedIfBusy';
import Marketplace from '$/pages/DuckPage/smarties/Marketplace';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import { animalPageRefetchAtom } from '$/pages/AnimalPage/config';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabTrade.module.scss';
import { TABS } from './config';
import ETabs from './types';

const TabTrade: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');

    const { data: feeAmount } = useOracleStaticValue('marketPlaceFee');

    const [currentTab, setCurrentTab] = useState<ETabs>(ETabs.MARKETPLACE);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();

    if (!isOwnedByCurrentAddress) {
        return (
            <Navigate
                to={
                    isDuck
                        ? generatePath(ROUTES.DUCK, { nftId: nftId || '', tab: EDuckTabs.MAIN })
                        : generatePath(ROUTES.TURTLE, { nftId: nftId || '', tab: ETurtleTabs.MAIN })
                }
            />
        );
    }

    return (
        <>
            <Header title={t('turtlepage.trade_tab.title')} titleClassName={st.mainTitle}>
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
                    <Trans key="1" i18nKey={`turtlepage.trade_tab.${currentTab}.instruction.text_1`} />
                </BulletListItem>
                <BulletListItem>
                    <Trans key="1" i18nKey={`turtlepage.trade_tab.${currentTab}.instruction.text_2`} />
                </BulletListItem>
                <BulletListItem>
                    <Trans
                        key="1"
                        i18nKey={`turtlepage.trade_tab.${currentTab}.instruction.text_3`}
                        values={{ feeAmount: convertMarketplaceFee(feeAmount) }}
                    />
                </BulletListItem>
            </ul>
            {/* this change is just a workaround to fix the tsc, this page should be erased in the TLK-673 */}
            <LockedIfBusy>
                {currentTab === ETabs.MARKETPLACE && <Marketplace refetchAtom={animalPageRefetchAtom} />}
            </LockedIfBusy>
        </>
    );
};

export default TabTrade;
