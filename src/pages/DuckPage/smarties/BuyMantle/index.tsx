import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';

import CancelBtn from '../../components/CancelBtn';
import ContentBlock from '../../components/ContentBlock';
import Mantle from '../../components/Mantle';
import st from './BuyMantle.module.scss';
import useBuyMantle from './hooks';

interface IProps {
    active?: boolean;
    onClose?: () => void;
}

const BuyMantle: FC<IProps> = ({ active, onClose }) => {
    const { t } = useTranslation();

    const { mantlePrice, handleBuyMantle } = useBuyMantle({ afterBuyMantle: onClose });

    return (
        <ContentBlock className={st.content}>
            <Mantle
                active={active}
                alwaysOpened
                currentLevel={1}
                className={st.buyMantle}
                min={1}
                title={t('duckpage.wars_tab.buy_mantle.title')}
                selectedLevel={1}
            />

            <div className={st.buttons}>
                <Button fluid onClick={handleBuyMantle}>
                    {t('portfolio.buy_a_mantle_btn', { mantlePrice })}
                </Button>

                {onClose && <CancelBtn className={st.cancelBtn} onClick={onClose} />}
            </div>
        </ContentBlock>
    );
};

export default BuyMantle;
