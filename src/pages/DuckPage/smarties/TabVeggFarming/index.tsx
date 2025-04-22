import { FC, useContext, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';

import { toEggs } from '$shared/domain/amounts';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import { useVPerches, VPerchContext } from '$/hooks/items/useVPerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import getUrl from '$/utils/getUrl';

import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { DuckTabsProps, TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ListPerches from '../PerchBlock/ListPerches/listPerches';
import GUIDE_TEXT from './config';
import useVeggFarmingHandlers from './hooks';
import st from './TabVeggFarming.module.scss';

const TabVeggFarming: FC<DuckTabsProps> = ({ data: duckDetails }: DuckTabsProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { userHasPerches, changeNftId, perchColorLetter } = useContext(VPerchContext);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(duckDetails.owner);
    const { data: vPerchPrice } = useOracleStaticValue('veggPerchFee');
    const { handleSend, handleBuyAndSend } = useVeggFarmingHandlers();
    useEffect(() => {
        if (nftId) {
            changeNftId(nftId);
        }
    }, [changeNftId, nftId]);
    const duckRarityCheck = (duckDetails?.rarity || 0) < 65;
    if (duckRarityCheck) {
        return <Navigate to={getUrl(ROUTES.DUCK_MAIN_TAB, { nftId })} />;
    }

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="duckpage.vegg_farming_tab.title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                    />
                }
                titleClassName={st.title}
            />
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.vegg_farming_tab.rules.title')}
                </Title>
                <Title as="h3" size="h3" className={st.title}>
                    <span className={st.lockedRule}>{t('duckpage.vegg_farming_tab.important')}</span>
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />
                <ExternalLink href={t('duckpage.vegg_farming_tab.rules.guide_link')}>
                    {t('duckpage.full_guide_link')}
                </ExternalLink>
            </ContentBlock>
            {isOwnedByCurrentAddress && (
                <LockedIfBusy data={duckDetails}>
                    <ListPerches perchesList={useVPerches} perchContext={VPerchContext} isVeggFarming />
                    {vPerchPrice != null && perchColorLetter !== '' ? (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasPerches ? handleSend : handleBuyAndSend}
                        >
                            {userHasPerches || vPerchPrice === 0
                                ? t('duckpage.farming_tab.button_free_text')
                                : t('duckpage.farming_tab.button_text', {
                                      value: toEggs(vPerchPrice).toFixed(1),
                                  })}
                        </Button>
                    ) : null}
                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasPerches && t('duckpage.vegg_farming_tab.automatically_purchase')}

                        <Text block>{t('duckpage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};
export default TabVeggFarming;
