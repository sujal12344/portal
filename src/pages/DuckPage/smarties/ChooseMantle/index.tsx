import React, { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

import { TUseUpgradeMantle, useMantles } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import BuyMantle from '$/pages/DuckPage/smarties/BuyMantle';
import { useToggleOpen } from '$/hooks/useToggleOpen';

import Mantle from '../../components/Mantle';
import st from './ChooseMantle.module.scss';

interface IProps {
    selectedLevel: number;
    selectedMantleId: string;
    setUpgradeData: Dispatch<SetStateAction<Partial<TUseUpgradeMantle>>>;
}

const ChooseMantle: FC<IProps> = ({ selectedLevel, selectedMantleId, setUpgradeData }) => {
    const { t } = useTranslation();

    const { isOpen: isBuyMantle, setOpen: setBuyMantle } = useToggleOpen();

    const { data: mantles } = useMantles();

    const handleClick = useEffectiveCallback((id: string, newLevel: number) => {
        setBuyMantle(false);
        setUpgradeData({
            selectedMantleId: id,
            currentLevel: newLevel,
            selectedLevel: newLevel,
        });
    });

    const handleChange = useEffectiveCallback((newSelectedLevel) => {
        setUpgradeData({ selectedLevel: newSelectedLevel });
    });

    const handleShowBuyMantle = useEffectiveCallback(() => {
        setUpgradeData({
            currentLevel: 1,
            selectedLevel: 1,
            selectedMantleId: '',
        });
        setBuyMantle(true);
    });

    const handleHideBuyMantle = () => setBuyMantle(false);

    return (
        <>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.wars_tab.choose_mantle.title')}
            </Title>

            <div className={st.container}>
                {mantles?.map(({ artefactId, level }) => (
                    <Mantle
                        key={artefactId}
                        active={selectedMantleId === artefactId}
                        className={st.container}
                        currentLevel={level}
                        id={artefactId}
                        min={level}
                        selectedLevel={selectedLevel}
                        onClick={handleClick}
                        onSelectedLevel={handleChange}
                    />
                ))}
            </div>
            <div className={st.container}>
                {!isBuyMantle && (
                    <Button fluid size="big" color="darkGray" onClick={handleShowBuyMantle}>
                        {t('duckpage.wars_tab.choose_mantle.buy_btn')}
                    </Button>
                )}

                {isBuyMantle && <BuyMantle active onClose={handleHideBuyMantle} />}
            </div>
        </>
    );
};

export default ChooseMantle;
