import React, { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
// import cn from 'classnames';

import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useRouteParams } from '$/hooks/react-router';
import Statistics from '$/pages/DuckPage/components/Statistics';
import OnSale from '$/pages/DuckPage/smarties/OnSale';
import { useAnimalParams } from '$/hooks/animals';
import useAnimalDetailsV2 from '$/hooks/animals/useAnimalDetailsV2';

import Header from '../../../DuckPage/components/Header';
import OnFarming from '../OnFarming';
import { useOwnedByCurrentAddress } from '../../hooks';
import { getActions, getStatistics } from './config';
import st from './TabMain.module.scss';

interface PropsTabMain {
    animal: AnimalType;
}

const TabMain: FC<PropsTabMain> = ({ animal }) => {
    const { nftId } = useRouteParams(ROUTES[animal]);
    const { t, i18n } = useTranslation();
    const { data, data: { onFarming, onSale } = {}, refetch } = useAnimalDetailsV2(nftId, animal);
    const parameters = useAnimalParams(data, animal);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);

    useEffect(() => {
        setTimeout(() => {
            refetch();
        }, 1200);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!data || !parameters) {
        return null;
    }

    return (
        <>
            <Header />

            {onFarming && <OnFarming animal={animal} toClaim={data.farmingParams?.toClaim} refetch={refetch} />}

            {onSale && <OnSale />}

            <div className={st.buttonsContainer}>
                <Title as="h2" size="h3" className={st.title}>
                    {t('duckpage.main_tab.actions.title')}
                </Title>

                {!onFarming &&
                    !onSale &&
                    getActions({ isOwnedByCurrentAddress, data, nftId, t, animal })
                        .filter(({ hidden }) => !hidden)
                        .map(({ id, color, icon, mod, iconClassName, title: actionTitle, subtitle, href }) => (
                            <Button
                                fluid
                                key={id}
                                className={`${st.btn} ${mod}`}
                                color={color}
                                href={href}
                                size="biggest"
                                startIcon={<img src={icon} alt="" className={st.icon} />}
                                type="icon-rounded"
                                selectionClassName={st.btnSelection}
                                iconClassName={iconClassName}
                            >
                                <div>
                                    <Text className={st.btnContent}>{actionTitle}</Text>
                                    {subtitle && <Text className={st.btnSubtitle}>{subtitle}</Text>}
                                </div>
                            </Button>
                        ))}
            </div>

            <Statistics rowClassName={st.statisticsRow} items={getStatistics({ data, t, i18n })} />
        </>
    );
};

export default TabMain;
