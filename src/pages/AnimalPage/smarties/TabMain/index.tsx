import { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
// import cn from 'classnames';

import { AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { useAnimalParams } from '$/hooks/animals';
import useAnimalDetailsV2 from '$/hooks/animals/useAnimalDetailsV2';
import { useRouteParams } from '$/hooks/react-router';
import Statistics from '$/pages/DuckPage/components/Statistics';
import OnSale from '$/pages/DuckPage/smarties/OnSale';

import Header from '../../../DuckPage/components/Header';
import { useOwnedByCurrentAddress } from '../../hooks';
import OnFarming from '../OnFarming';
import st from './TabMain.module.scss';
import { getActions, getStatistics } from './config';
import { QueryObserverResult } from '@tanstack/react-query';
import { useRecoilState } from 'recoil';
import { animalPageRefetchAtom } from '../../config';

interface PropsTabMain {
    animal: AnimalType;
    refetchParameters: () => Promise<QueryObserverResult<IAnimalsParamsFromGenotype, unknown>>;
}

const TabMain: FC<PropsTabMain> = ({ animal, refetchParameters }) => {
    const { nftId } = useRouteParams();
    const { t, i18n } = useTranslation('AnimalPage');
    const [ts, setTs] = useRecoilState(animalPageRefetchAtom);
    const { data, data: { onFarming, onSale } = {}, refetch } = useAnimalDetailsV2(nftId, animal, ts);
    const parameters = useAnimalParams(data, animal);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);

    useEffect(() => {
        setTimeout(async () => {
            await refetch();
            await refetchParameters();
        }, 1200);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data?.onFarming]);

    if (!data || !parameters) {
        return null;
    }

    return (
        <>
            <Header />

            {onFarming && <OnFarming animal={animal} toClaim={data.farmingParams?.toClaim} refetch={refetch} />}

            {onSale && <OnSale owner={data.owner} setTs={setTs} />}

            <div className={st.buttonsContainer}>
                <Title as="h2" size="h3" className={st.title}>
                    {t('main_tab.actions.title')}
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

            <Statistics rowClassName={st.statisticsRow} items={getStatistics({ data, t, i18n, animalType: animal })} />
        </>
    );
};

export default TabMain;
