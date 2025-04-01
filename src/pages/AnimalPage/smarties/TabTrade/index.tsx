import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { Navigate, useParams } from 'react-router-dom';

import { convertMarketplaceFee } from '$shared/domain/marketplace';
import { AnimalType } from '$shared/types/animals';

import TabsMenu from '$/components/TabsMenu';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { BulletListItem } from '$/pages/DuckPage/components/BulletList';
import Header from '$/pages/DuckPage/components/Header';
import LockedIfBusy from '$/pages/DuckPage/components/LockedIfBusy';
import Marketplace from '$/pages/DuckPage/smarties/Marketplace';
import { ETurtleTabs } from '$/types/turtle';

import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabTrade.module.scss';
import { TABS } from './config';
import ETabs from './types';
import { animalPageRefetchAtom } from '../../config';

type TabTradeProps = {
    animal: AnimalType;
};

const TabTrade: FC<TabTradeProps> = ({ animal }: TabTradeProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: feeAmount } = useOracleStaticValue('marketPlaceFee');

    const [currentTab, setCurrentTab] = useState<ETabs>(ETabs.MARKETPLACE);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);

    if (!isOwnedByCurrentAddress) {
        return <Navigate to={generatePath(ROUTES[animal], { nftId: nftId ?? '', tab: ETurtleTabs.MAIN })} />;
    }

    return (
        <>
            <Header title={t('turtle_page.trade_tab.title')} titleClassName={st.mainTitle}>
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
                    <Trans key="1" i18nKey={`turtle_page.trade_tab.${currentTab}.instruction.text_1`} />
                </BulletListItem>
                <BulletListItem>
                    <Trans key="1" i18nKey={`turtle_page.trade_tab.${currentTab}.instruction.text_2`} />
                </BulletListItem>
                <BulletListItem>
                    <Trans
                        key="1"
                        i18nKey={`turtle_page.trade_tab.${currentTab}.instruction.text_3`}
                        values={{ feeAmount: convertMarketplaceFee(feeAmount) }}
                    />
                </BulletListItem>
            </ul>

            <LockedIfBusy animalType={animal}>
                {currentTab === ETabs.MARKETPLACE && <Marketplace refetchAtom={animalPageRefetchAtom} />}
            </LockedIfBusy>
        </>
    );
};

export default TabTrade;
