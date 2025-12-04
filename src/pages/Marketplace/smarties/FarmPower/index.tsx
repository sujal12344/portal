import { FC } from 'react';
import { Trans } from 'react-i18next';

import RangeDouble from '$/components/common/RangeDouble';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';

import { MAX_FARM_POWER_TO } from '../../constants';
import { useFilters } from '../../hooks';
import st from './FarmPower.module.scss';

interface IProps {
    className?: string;
}

const FarmPower: FC<IProps> = ({ className }) => {
    const { currentParam: farmingPowerFrom, handleChangeParam: changeFarmingPowerFrom } =
        useFilters('farmingPowerFrom');
    const { currentParam: farmingPowerTo, handleChangeParam: changeFarmingPowerTo } = useFilters('farmingPowerTo');

    const handleChangeSlider = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeFarmingPowerFrom(from);
        } else {
            changeFarmingPowerTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    i18nKey="farmPower"
                    components={{ yellow: <Text color="yellow" className="xmas-color-light" /> }}
                    values={{
                        from: separateThousands(farmingPowerFrom),
                        to: `${separateThousands(farmingPowerTo)}${
                            Number(farmingPowerTo) === MAX_FARM_POWER_TO ? '+' : ''
                        }`,
                    }}
                />
            </Title>

            <RangeDouble
                valueFrom={Number(farmingPowerFrom)}
                valueTo={Number(farmingPowerTo)}
                min={0}
                max={MAX_FARM_POWER_TO}
                onChange={handleChangeSlider}
            />
        </div>
    );
};

export default FarmPower;
