import { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import Input from '$/components/common/Input';
import Title from '$/components/common/Title';

import ContentBlock from '../../../components/ContentBlock';
import useDuckRentHandlers from '../hooks/useDuckRentHandlers';
import st from './RewardRatio.module.css';
import useRewardRatio from './useRewardRatio';

const RewardRatio: FC = () => {
    const { t } = useTranslation();
    const { amount, setToMe, setToPlayer, onBlur } = useRewardRatio();
    const { setRatio } = useDuckRentHandlers();

    useEffect(() => {
        setRatio(Number(amount));
    }, [amount, setRatio]);

    return (
        <ContentBlock>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.rent_tab.ratio.title')}
            </Title>
            <Title as="h4" size="h4" className={st.subtitle}>
                {t('duckpage.rent_tab.ratio.subtitle')}
            </Title>

            <div className={st.inputs}>
                <Input
                    containerClassName={st.inputContainer}
                    className={st.input}
                    name="to-me"
                    type="number"
                    value={amount}
                    onChange={setToMe}
                    onBlur={onBlur}
                    postfix={<span className={st.postfix}>%</span>}
                    bgColor="rgba(0, 0, 0, 0.5)"
                    padding="10px"
                    borderRadius="8px"
                    min={1}
                    max={99}
                />
                <span className={st.toMe}>{t('duckpage.rent_tab.ratio.to_me')}</span>
                <Input
                    containerClassName={st.inputContainer}
                    className={st.input}
                    name="to-player"
                    type="number"
                    value={String(100 - Number(amount))}
                    onBlur={onBlur}
                    onChange={setToPlayer}
                    postfix={<span className={st.postfix}>%</span>}
                    bgColor="rgba(0, 0, 0, 0.5)"
                    padding="10px"
                    borderRadius="8px"
                    min={1}
                    max={99}
                />
                <span>{t('duckpage.rent_tab.ratio.to_player')}</span>
            </div>
        </ContentBlock>
    );
};

export default RewardRatio;
