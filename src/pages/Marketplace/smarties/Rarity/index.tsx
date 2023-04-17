import { FC } from 'react';
import { Trans } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Title from '$/components/common/Title';
import Text from '$/components/common/Text';
import RangeDouble from '$/components/common/RangeDouble';

import { useFilters } from '../../hooks';
import st from './Rarity.module.scss';

interface IProps {
    className?: string;
}

const Rarity: FC<IProps> = ({ className }) => {
    const { currentParam: rarityFrom, handleChangeParam: changeRarityFrom } = useFilters('rarityFrom');
    const { currentParam: rarityTo, handleChangeParam: changeRarityTo } = useFilters('rarityTo');

    const handleChange = useEffectiveCallback(({ from, to, change }) => {
        if (change === 'from') {
            changeRarityFrom(from);
        } else {
            changeRarityTo(to);
        }
    });

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                <Trans
                    i18nKey="marketplace.rarity"
                    components={{ yellow: <Text color="yellow" /> }}
                    values={{ from: rarityFrom, to: rarityTo }}
                />
            </Title>

            <RangeDouble valueFrom={Number(rarityFrom)} valueTo={Number(rarityTo)} onChange={handleChange} />
        </div>
    );
};

export default Rarity;
