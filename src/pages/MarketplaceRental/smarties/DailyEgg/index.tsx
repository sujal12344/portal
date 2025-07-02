import { FC } from 'react';
import { Trans } from 'react-i18next';

import RangeDouble from '$/components/common/RangeDouble';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';

import { MAX_DAILY_EGG } from '../../constants';
import { useFilters } from '../../hooks';
import st from './DailyEgg.module.scss';

interface IProps {
    className?: string;
}

const DailyEgg: FC<IProps> = ({ className }) => {
    const { currentParam: dailyEggFrom, handleChangeParam: changeDailyEggFrom } = useFilters('dailyEggFrom');
    const { currentParam: dailyEggTo, handleChangeParam: changeDailyEggTo } = useFilters('dailyEggTo');

    const handleChange = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeDailyEggFrom(from);
        } else {
            changeDailyEggTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    ns="MarketplaceRentalPage"
                    i18nKey="dailyEgg"
                    components={{ yellow: <Text color="yellow" /> }}
                    values={{
                        from: dailyEggFrom,
                        to: `${separateThousands(dailyEggTo)}${Number(dailyEggTo) === MAX_DAILY_EGG ? '+' : ''}`,
                    }}
                />
            </Title>

            <RangeDouble
                valueFrom={Number(dailyEggFrom)}
                valueTo={Number(dailyEggTo)}
                onChange={handleChange}
                max={MAX_DAILY_EGG}
            />
        </div>
    );
};

export default DailyEgg;
