import { FC, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import useOpenseaDuck from '$/hooks/opensea/useOpenseaDuck';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';

import Statistics from '../../components/Statistics';
import ContentBlock from '../../components/ContentBlock';
import useUnlockFromOpensea from './hooks';
import st from './OnOpensea.module.scss';

const OnSale: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const [disabled, setDisabled] = useState(false);

    const { data: { assetId = '' } = {}, refetch } = useDuckDetails(nftId);
    const { data: openseaNft } = useOpenseaDuck(assetId);

    const handleUnlock = useUnlockFromOpensea({
        assetId,
        disabled,
        onTradeSendStart: () => setDisabled(true),
        onTradeSendSuccess: () => refetch(),
        onTradeSendEnd: () => setDisabled(false),
    });

    return (
        <div className={st.content}>
            <ContentBlock>
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.on_opensea.title')}
                </Title>

                <Statistics items={[{ title: t('duckpage.main_tab.on_opensea.farmed'), value: '0.3453 EGG' }]} />
            </ContentBlock>

            <Button fluid disabled={disabled || !openseaNft} className={st.btn} size="big" onClick={handleUnlock}>
                {t('duckpage.main_tab.on_opensea.unlock_btn')}
            </Button>
        </div>
    );
};

export default OnSale;
