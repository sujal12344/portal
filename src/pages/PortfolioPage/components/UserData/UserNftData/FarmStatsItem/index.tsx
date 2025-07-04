/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import StatsBarItem from '$/components/common/StatsBarItem';
import Tooltip from '$/components/common/Tooltip';
import cn from 'classnames';
import st from './FarmStatsItem.module.scss';
import { AnimalType } from '$shared/types/animals';
interface IFarmStatsItemProps {
    className?: string;
    tooltipText: string;
    tooltipValues?: string | number | Record<string, any>;
    title?: string;
    value: string | number;
    icon: string;
    nftType: string;
    itemClassNames?: string;
    titleParams?: Record<string, string | number>;
}

const FarmStatsItem: FC<IFarmStatsItemProps> = ({
    className,
    tooltipText,
    tooltipValues,
    title,
    value,
    icon,
    nftType,
    itemClassNames,
    titleParams,
}) => {
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const iconBigNfts = [AnimalType.CANINES, AnimalType.FELINES, AnimalType.EAGLES] as string[];
    const target = (
        <StatsBarItem
            className={cn(st.item)}
            title={title}
            titleParams={titleParams}
            value={value}
            t={t}
            icon={
                <img
                    className={cn(st.icon, {
                        [st.iconBig]: iconBigNfts.includes(nftType) && title?.startsWith('animals'),
                    })}
                    src={icon}
                    alt="Stats"
                />
            }
        />
    );

    return (
        <Tooltip position="bottom" target={target} className={cn(className, itemClassNames)}>
            {t(tooltipText, tooltipValues)}
        </Tooltip>
    );
};

export default FarmStatsItem;
