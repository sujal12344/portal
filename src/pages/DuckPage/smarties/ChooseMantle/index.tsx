import React, { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

import { TUseUpgradeMantle, useMantles } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Title from '$/components/common/Title';

import Mantle from '../../components/Mantle';
import st from './ChooseMantle.module.scss';

interface IProps {
    selectedLevel: number;
    selectedMantleId: string;
    setUpgradeData: Dispatch<SetStateAction<Partial<TUseUpgradeMantle>>>;
}

const ChooseMantle: FC<IProps> = ({ selectedLevel, selectedMantleId, setUpgradeData }) => {
    const { t } = useTranslation();

    const { data: mantles } = useMantles();

    const handleClick = useEffectiveCallback((id: string, newLevel: number) => {
        setUpgradeData({
            selectedMantleId: id,
            currentLevel: newLevel,
            selectedLevel: newLevel,
        });
    });

    const handleChange = useEffectiveCallback((newSelectedLevel) => {
        setUpgradeData({ selectedLevel: newSelectedLevel });
    });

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
        </>
    );
};

export default ChooseMantle;
