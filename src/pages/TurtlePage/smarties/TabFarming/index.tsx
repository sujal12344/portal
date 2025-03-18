import { FC, useContext, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { toEggs } from '$shared/domain/amounts';
import { TurtleLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { SandContext, useSandPrice } from '$/hooks/items/UseSand';

import BulletList from '../../../DuckPage/components/BulletList';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import Header from '../../../DuckPage/components/Header';
import LockedIfBusy from '../../../DuckPage/components/LockedIfBusy';
import { TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ListSands from '../SandBlock/ListSands/listSands';
import st from './TabFarming.module.scss';
import GUIDE_TEXT from './config';
import useFarmingHandlers from './hooks';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import useAuth from '$/hooks/useAuth';

const TabFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { userHasSands, changeNftId, farmPower } = useContext(SandContext);

    useEffect(() => {
        changeNftId(nftId || '');
    }, [changeNftId, nftId]);
    const { data: perchPrice } = useSandPrice();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const { handleSend, handleBuyAndSend } = useFarmingHandlers();

    const { userAddress } = useAuth();
    const [diffrence, setDiffrence] = useState<undefined | string>();

    useEffect(() => {
        const calculateDiffrence = async (_perchPrice: number) => {
            const balance = await pricesAndBalanceService.getEggsBalance(userAddress);
            const diff = balance - _perchPrice;
            if (diff < 0) setDiffrence(toEggs(diff as integer).toFixed(2));
        };

        if (!userHasSands && perchPrice) {
            calculateDiffrence(perchPrice as integer);
        }
    }, [perchPrice, userAddress, userHasSands]);

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="turtlepage.farming_tab.title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{ value: farmPower }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('turtlepage.farming_tab.rules.title')}
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />

                <ExternalLink className={st.link} href={TurtleLinks.FarmingFullGuide}>
                    {t('turtlepage.full_guide_link')}
                </ExternalLink>
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListSands />

                    {perchPrice != null && (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasSands ? handleSend : handleBuyAndSend}
                            disabled={diffrence !== undefined}
                        >
                            {userHasSands || perchPrice === 0
                                ? t('duckpage.farming_tab.button_free_text')
                                : t('duckpage.farming_tab.button_text', { value: toEggs(perchPrice).toFixed() })}
                            {diffrence !== undefined && (
                                <span className={st.tooltip}>
                                    {t('duckpage.farming_tab.insufficient_funds_text', {
                                        value: Math.abs(Number(diffrence)).toFixed(2),
                                    })}
                                </span>
                            )}
                        </Button>
                    )}

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasSands && t('turtlepage.farming_tab.automatically_purchase')}

                        <Text block>{t('turtlepage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabFarming;
