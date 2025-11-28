import { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';

import RangeDouble from '$/components/common/RangeDouble';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { separateThousands } from '$/utils/formatNumber';

import { useFilters } from '../../hooks';
import st from './RewardRatio.module.scss';

interface IProps {
    className?: string;
}

const RewardRatio: FC<IProps> = ({ className }) => {
    const { currentParam: initialRewardFrom, handleChangeParam: changeRewardFrom } = useFilters('rewardFrom');
    const { currentParam: initialRewardTo, handleChangeParam: changeRewardTo } = useFilters('rewardTo');

    const [rewardFrom, setRewardFrom] = useState(initialRewardFrom);
    const [rewardTo, setRewardTo] = useState(initialRewardTo);

    const { minRewardPercentage, maxRewardPercentage } = useRentalStaticKeys();

    useEffect(() => {
        if (initialRewardFrom) {
            setRewardFrom(Number(initialRewardFrom));
        }
    }, [initialRewardFrom]);

    useEffect(() => {
        if (initialRewardTo) {
            setRewardTo(Number(initialRewardTo));
        }
    }, [initialRewardTo]);

    const handleChangeSlider = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            setRewardFrom(from);
        } else {
            setRewardTo(to);
        }
    });

    const handleChangeSliderCompleted = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeRewardFrom(from);
        } else {
            changeRewardTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    ns="MarketplaceRentalPage"
                    i18nKey="reward_ratio"
                    components={{ yellow: <Text color="yellow" className="xmas-color-light" /> }}
                    values={{
                        from: separateThousands(rewardFrom),
                        to: `${separateThousands(rewardTo)}`,
                    }}
                />
            </Title>

            <RangeDouble
                valueFrom={Number(rewardFrom)}
                valueTo={Number(rewardTo)}
                max={100 - minRewardPercentage}
                min={100 - maxRewardPercentage}
                onChange={handleChangeSlider}
                onChangeCompleted={handleChangeSliderCompleted}
            />
        </div>
    );
};

export default RewardRatio;
