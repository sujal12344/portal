import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { Lap } from '$shared/types/warsStats';

import st from '../../StatisticsStatsDetails.module.css';
import TotalItem from '../TotalItem';

interface IProps {
    lapDetails: Lap | undefined;
    lapid: string;
    className?: string;
}
const TotalItemsMobile: FC<IProps> = ({ lapDetails, className, lapid }) => {
    const { t } = useTranslation();
    const formatDate = (date: Date): string => {
        if (!date) return '';
        const currentDate = new Date(date);
        const day = currentDate.getDate().toString().padStart(2, '0');
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        const year = currentDate.getFullYear().toString();
        return `${day}/${month}/${year}`;
    };
    return (
        <div className={className || st.generalData}>
            <TotalItem title={t('statistics.wars.lap_id')} value={lapid} />
            <div className={st.totalItemDates}>
                <TotalItem
                    title={t('statistics.wars.start_date')}
                    value={lapDetails && lapDetails.startDate ? formatDate(lapDetails.startDate) : ''}
                />
                <TotalItem
                    title={t('statistics.wars.end_date')}
                    value={lapDetails && lapDetails.endDate ? formatDate(lapDetails.endDate) : ''}
                />
            </div>
            <TotalItem title={t('statistics.wars.wins')} value={`${lapDetails?.wins}`} />
        </div>
    );
};

export default TotalItemsMobile;
