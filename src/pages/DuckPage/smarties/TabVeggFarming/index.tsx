import { FC, useContext, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Redirect, useParams } from 'react-router';

import { toEggs } from '$shared/domain/amounts';

import Title from '$/components/common/Title';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Button from '$/components/common/Button';
import { useVPerches, VPerchContext } from '$/hooks/items/useVPerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useDuckDetails } from '$/hooks/duck';
import { ROUTES } from '$/constants';
import getUrl from '$/utils/getUrl';

import ContentBlock from '../../components/ContentBlock';
import BulletList from '../../components/BulletList';
import st from './TabVeggFarming.module.scss';
import GUIDE_TEXT from './config';
import Header from '../../components/Header';
import { useOwnedByCurrentAddress } from '../../hooks';
import useVeggFarmingHandlers from './hooks';
import LockedIfBusy from '../../components/LockedIfBusy';
import ListPerches from '../PerchBlock/ListPerches/listPerches';
import { TRANSACTION_FEE } from '../../config';

const TabVeggFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { userHasPerches, changeNftId, perchColorLetter } = useContext(VPerchContext);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const { data: duckDetails } = useDuckDetails(nftId);
    const { data: vPerchPrice } = useOracleStaticValue('veggPerchFee');
    const { handleSend, handleBuyAndSend } = useVeggFarmingHandlers();
    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);
    const duckRarityCheck = (duckDetails?.rarity || 0) < 65;
    if (duckRarityCheck) {
        return <Redirect to={getUrl(ROUTES.DUCK_MAIN_TAB, { nftId })} />;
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
                <LockedIfBusy>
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
