import React, { FC, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { MutantLinks } from '$shared/utils/links';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import { MutariumContext, useMutariumPrice } from '$/hooks/items/useMutariums';
import useMutantDetails from '$/hooks/mutant/useMutantDetails';

import Header from '../../../DuckPage/components/Header';
import BulletList from '../../../DuckPage/components/BulletList';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import LockedIfBusy from '../../../DuckPage/components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import useFarmingHandlers from './hooks';
import GUIDE_TEXT from './config';
import st from './TabFarming.module.scss';
import ListMutariums from '../MutariumBlock/ListMutariums/listMutariums';
import { TRANSACTION_FEE } from '../../config';

const TabFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { data } = useMutantDetails(nftId);
    const { userHasMutariums, changeNftId } = useContext(MutariumContext);

    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);
    const { data: mutariumPrice } = useMutariumPrice();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const { handleSend, handleBuyAndSend } = useFarmingHandlers();

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="turtlepage.farming_tab.title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{ value: data?.farmingPower?.toFixed(0) }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('mutantpage.farming_tab.rules.title')}
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />

                <ExternalLink className={st.link} href={MutantLinks.FarmingFullGuide}>
                    {t('mutantpage.full_guide_link')}
                </ExternalLink>
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListMutariums />

                    {mutariumPrice != null && (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasMutariums ? handleSend : handleBuyAndSend}
                        >
                            {userHasMutariums || mutariumPrice === 0
                                ? t('mutantpage.farming_tab.button_free_text')
                                : t('mutantpage.farming_tab.button_text', {
                                      value: toEggs(mutariumPrice as integer).toFixed(),
                                  })}
                        </Button>
                    )}

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasMutariums && t('mutantpage.farming_tab.automatically_purchase')}

                        <Text block>{t('mutantpage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabFarming;
