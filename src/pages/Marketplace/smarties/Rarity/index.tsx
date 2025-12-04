import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import RangeDouble from '$/components/common/RangeDouble';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useFilters } from '../../hooks';
import st from './Rarity.module.scss';

interface IProps {
    className?: string;
}

const Rarity: FC<IProps> = ({ className }) => {
    useTranslation('MarketplacePage');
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
                    i18nKey="rarity"
                    ns="MarketplacePage"
                    components={{ yellow: <Text color="yellow" className="xmas-color-light" /> }}
                    values={{ from: rarityFrom, to: rarityTo }}
                />
            </Title>

            <RangeDouble valueFrom={Number(rarityFrom)} valueTo={Number(rarityTo)} onChange={handleChange} />
        </div>
    );
};

export default Rarity;
