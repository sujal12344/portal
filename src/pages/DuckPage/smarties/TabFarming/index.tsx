import { FC, useContext, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { toEggs } from '$shared/domain/amounts';
import { DuckLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { PerchContext, usePerches, usePerchPrice } from '$/hooks/items/UsePerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ListPerches from '../PerchBlock/ListPerches/listPerches';
import GUIDE_TEXT from './config';
import useFarmingHandlers from './hooks';
import st from './TabFarming.module.scss';

const TabFarming: FC<{ owner: string }> = ({ owner }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { userHasPerches, changeNftId, perchColorLetter } = useContext(PerchContext);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);
    const { data: perchPriceInfo } = usePerchPrice();
    const { data: perchPrice } = useOracleStaticValue('perchFee');

    const { handleSend, handleBuyAndSend } = useFarmingHandlers();
    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);
    if (!perchPriceInfo || perchPriceInfo['price'] === undefined) {
        return null;
    }
    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="duckpage.farming_tab.title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                    />
                }
                titleClassName={st.title}
            />
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.farming_tab.rules.title')}
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />
                <ExternalLink href={t('duckpage.farming_tab.rules.guide_link')}>
                    {DuckLinks.SendToFarmingFullGuide}
                </ExternalLink>
            </ContentBlock>
            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListPerches perchesList={usePerches} perchContext={PerchContext} isVeggFarming={false} />
                    {perchPrice != null && perchColorLetter !== '' ? (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasPerches ? handleSend : handleBuyAndSend}
                        >
                            {userHasPerches || perchPriceInfo['price'] === 0
                                ? t('duckpage.farming_tab.button_free_text')
                                : t('duckpage.farming_tab.button_text', {
                                      value: toEggs(perchPriceInfo['perchPriceForUser'] as integer).toFixed(2),
                                      spentValue: toEggs(perchPriceInfo['saved'] as integer).toFixed(2),
                                  })}
                        </Button>
                    ) : null}
                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasPerches && t('duckpage.farming_tab.automatically_purchase')}

                        <Text block>{t('duckpage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};
export default TabFarming;
