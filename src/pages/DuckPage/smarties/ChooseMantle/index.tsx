import { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import { TUseUpgradeMantle } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useToggleOpen } from '$/hooks/useToggleOpen';
import BuyMantle from '$/pages/DuckPage/smarties/BuyMantle';

import Mantle from '../../components/Mantle';
import st from './ChooseMantle.module.scss';
import { IMantleDetails } from '$shared/types/games';

interface IProps {
    selectedLevel: number;
    selectedMantleId: string;
    setUpgradeData: Dispatch<SetStateAction<Partial<TUseUpgradeMantle>>>;
    mantles: IMantleDetails[];
}

const ChooseMantle: FC<IProps> = ({ mantles, selectedLevel, selectedMantleId, setUpgradeData }) => {
    const { t } = useTranslation();

    const { isOpen: isBuyMantle, setOpen: setBuyMantle } = useToggleOpen();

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
                {mantles?.map(({ assetId, level }) => (
                    <Mantle
                        key={assetId}
                        active={selectedMantleId === assetId}
                        className={st.container}
                        currentLevel={level}
                        id={assetId}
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
