import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { useToggleOpen } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Range from '$/components/common/Range';

import Statistics from '../Statistics';
import MantleImage from '../MantleImage';
import { MANTLE_MAX_LEVEL } from '../../config';
import getStatistics from './config';
import st from './Mantle.module.scss';

interface IProps {
    active?: boolean;
    alwaysOpened?: boolean;
    className?: string;
    currentLevel: number;
    id?: string;
    min: number;
    title?: string;
    selectedLevel: number;
    onClick?: (id: string, level: number) => void;
    onSelectedLevel?: (level: number) => void;
}

const Mantle: FC<IProps> = (props) => {
    const { active, alwaysOpened, className, currentLevel, id, min, title, selectedLevel, onClick, onSelectedLevel } =
        props;

    const { t } = useTranslation();

    const { isOpen, ref, setOpen } = useToggleOpen();

    const classNames = cn(
        { [st.opened]: alwaysOpened || isOpen, [st.active]: active, [st.alwaysOpened]: alwaysOpened },
        className,
    );

    const handleMantleClick = useEffectiveCallback(() => (id ? onClick?.(id, currentLevel) : undefined));

    const handleUpgradeClick = useEffectiveCallback(() => {
        handleMantleClick();
        setOpen(true);
    });

    const handleChangeRange = useEffectiveCallback(({ currentTarget: { value } }) => onSelectedLevel?.(Number(value)));

    return (
        <div className={classNames} ref={ref}>
            <div className={st.buttonContainer}>
                <button type="button" className={st.btn} onClick={handleMantleClick}>
                    <span className={st.imageContainer}>
                        <MantleImage mantleClassName={st.image} />
                    </span>

                    <Text align="left" className={st.btnContent}>
                        <Title as="span" size="h3" className={st.title}>
                            {t('duckpage.wars_tab.choose_mantle.level', { value: currentLevel })}
                        </Title>

                        <Text transparent block size="small" className={st.statistics}>
                            {currentLevel === 1
                                ? t('duckpage.wars_tab.choose_mantle.basic_mantle')
                                : t('duckpage.wars_tab.choose_mantle.reward_booster', {
                                      value: separateThousands(currentLevel * 100),
                                  })}
                        </Text>
                    </Text>
                </button>

                <button type="button" className={st.upgradeBtn} onClick={handleUpgradeClick}>
                    ↑
                </button>
            </div>

            <div className={st.content}>
                <Title as="p" size="h2" className={st.title}>
                    {title || t('duckpage.wars_tab.upgrade_mantle.title')}
                </Title>

                {onSelectedLevel && (
                    <Range
                        className={st.range}
                        min={min}
                        max={MANTLE_MAX_LEVEL}
                        step={1}
                        value={selectedLevel}
                        onChange={handleChangeRange}
                    />
                )}

                <Statistics
                    items={getStatistics({ t, withoutIncrease: !onSelectedLevel, currentLevel, selectedLevel })}
                />
            </div>
        </div>
    );
};

export default Mantle;
