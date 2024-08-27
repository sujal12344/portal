import React from 'react';
import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import RebirthOutcome from '../../components/RebirthOutcome';
import RebirthOutcomeWrapper from '../../components/RebirthOutcomeWrapper';
import classes from './RebirthOutcomes.module.css';
import { rebirthOutcomes } from './config';

const RebirthOutcomes = ({ animal }: { animal: AnimalType }): JSX.Element => {
    const { t } = useTranslation();
    const translationType = animal.toLowerCase();
    const isThanksgivingEventEnabled = useFeatureFlag('THANKSGIVING_EVENT_ENABLED');

    return (
        <div className={classes.items}>
            {rebirthOutcomes(isThanksgivingEventEnabled)[animal].map((item) => (
                <RebirthOutcomeWrapper key={`${item.title}-${item.chance}-${animal}`}>
                    <RebirthOutcome
                        title={t(
                            `${translationType}_page.rebirth_tab.chances.${item.title}`,
                            item.level ? { level: item.level } : null,
                        )}
                        img={item.img}
                        chance={item.chance}
                        newChance={item.newChance}
                    />
                </RebirthOutcomeWrapper>
            ))}
        </div>
    );
};

export default RebirthOutcomes;
