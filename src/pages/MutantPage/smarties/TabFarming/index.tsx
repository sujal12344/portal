import { FC, useContext, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { toEggs } from '$shared/domain/amounts';
import { MutantLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { MutariumContext, useMutariumPrice } from '$/hooks/items/useMutariums';
import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';

import BulletList from '../../../DuckPage/components/BulletList';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import Header from '../../../DuckPage/components/Header';
import LockedIfBusy from '../../../DuckPage/components/LockedIfBusy';
import { TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ListMutariums from '../MutariumBlock/ListMutariums/listMutariums';
import st from './TabFarming.module.scss';
import GUIDE_TEXT from './config';
import useFarmingHandlers from './hooks';
import useAuth from '$/hooks/useAuth';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

const TabFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { data } = useMutantDetails(nftId);
    const { userHasMutariums, changeNftId, mutariumColorLetter } = useContext(MutariumContext);
    const rebirthMutariums = ['D', 'G'];
    const { data: mutariumPrice } = useMutariumPrice();
    const { userAddress } = useAuth();
    const isOwnedByCurrentAddress = userAddress === data?.owner;
    const { handleSend, handleBuyAndSend } = useFarmingHandlers();
    const [diffrence, setDiffrence] = useState<undefined | string>();

    useEffect(() => {
        const calculateDiffrence = async (_perchPrice: number) => {
            const balance = await pricesAndBalanceService.getEggsBalance(userAddress);
            const diff = balance - _perchPrice;
            if (diff < 0) setDiffrence(toEggs(diff as integer).toFixed(2));
        };

        if (!userHasMutariums && mutariumPrice) {
            calculateDiffrence(mutariumPrice as integer);
        }
    }, [mutariumPrice, userAddress, userHasMutariums]);

    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);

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
                    {((!userHasMutariums && !rebirthMutariums.includes(mutariumColorLetter)) || userHasMutariums) && (
                        <>
                            {mutariumPrice != null && (
                                <Button
                                    fluid
                                    size="big"
                                    className={st.btn}
                                    onClick={userHasMutariums ? handleSend : handleBuyAndSend}
                                    disabled={
                                        (!userHasMutariums && rebirthMutariums.includes(mutariumColorLetter)) ||
                                        diffrence !== undefined
                                    }
                                >
                                    {userHasMutariums || mutariumPrice === 0
                                        ? t('mutantpage.farming_tab.button_free_text')
                                        : t('mutantpage.farming_tab.button_text', {
                                              value: toEggs(mutariumPrice as integer).toFixed(),
                                          })}
                                    {diffrence !== undefined && (
                                        <span className={st.tooltip}>
                                            {t('mutantpage.farming_tab.insufficient_funds_text', {
                                                value: Math.abs(Number(diffrence)).toFixed(2),
                                            })}
                                        </span>
                                    )}
                                </Button>
                            )}

                            <Text transparent as="p" align="center" size="small" className={st.warningText}>
                                {!userHasMutariums && t('mutantpage.farming_tab.automatically_purchase')}

                                <Text block>
                                    {t('mutantpage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}
                                </Text>
                            </Text>
                        </>
                    )}
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabFarming;
