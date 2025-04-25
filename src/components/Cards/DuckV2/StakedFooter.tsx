import Button from '$/components/common/Button';
import { FC } from 'react';
import st from './Duck.module.scss';
import { useTranslation } from 'react-i18next';

const AnimalStakedFooter: FC<{
    buttonText?;
    onClick?;
    onUnstake?;
    buttonColor?;
}> = ({ buttonText, onClick, onUnstake, buttonColor }) => {
    const { t } = useTranslation();
    return (
        <div className={st.buttonHolder}>
            <Button fluid={true} shape="square" className={st.btn} onClick={onClick}>
                <p className={st[buttonColor]}>{buttonText}</p>
            </Button>
            <Button fluid={true} shape="square" className={st.unstakeBtn} onClick={onUnstake}>
                <p className={st[buttonColor]}>{t('common.unstake')}</p>
            </Button>
        </div>
    );
};

export default AnimalStakedFooter;
