import cn from 'classnames';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import Title from '$/components/common/Title';
import { StakingItemContext, useStakingItemPrice } from '$/hooks/items/UseStakingItem';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import st from './DockingBlock.module.scss';
import ShowDocking from './ShowStakingItem';

const StakingItemBlock = ({ animalType }: { animalType: AnimalType }): JSX.Element => {
    const { t } = useTranslation();
    const animalName = animalType.toLowerCase();
    const {
        userHasStakingItems,
        StakingItemColor: backgroundColor,
        stakingItemColorLetter,
    } = useContext(StakingItemContext);
    const stakingItemTranslation = singularize(
        ANIMAL_PROPERTIES.find((animal) => animal.animalType === animalType)?.stakingItem ?? '',
    );
    const { data: price } = useOracleStaticValue(`${animalName}PerchFee` as 'caninePerchFee' | 'felinePerchFee');
    const { data: dockingPrice } = useStakingItemPrice(Number(price));

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <ShowDocking colorLetter={stakingItemColorLetter} animalType={animalType} />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasStakingItems })}>
                {userHasStakingItems
                    ? t(`${animalName}_page.farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_title`)
                    : t(
                          `${animalName}_page.farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_title`,
                      )}
            </Title>

            {!userHasStakingItems && (
                <p>
                    {t(
                        `${animalName}_page.farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_text`,
                        {
                            eggValue: Number(dockingPrice) / 1e8,
                        },
                    )}
                </p>
            )}
        </ContentBlock>
    );
};

export default StakingItemBlock;
