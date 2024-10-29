import React, { FC, useEffect } from 'react';
import { Trans } from 'react-i18next';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import type { IFarmType, WarsState } from '$shared/types';
import { shuffle } from '$shared/utils';

import FarmsStatsService from '$/services/Wars/FarmsStatsService';
import type { RootState } from '$/store';
import { changeFarm, loadFarms } from '$/store/actions/wars.actions';

import PageLoader from '../../../common/PageLoader';
import FarmCard, { FormCardRowsFn } from '../components/FarmCard';
import classes from './Farms.module.sass';

const Farms: FC = () => {
    const dispatch = useDispatch();
    const wars = useSelector<RootState>((state) => state.wars, shallowEqual) as WarsState;

    const onCardClick = (farm: IFarmType) => {
        dispatch(changeFarm(farm));
    };

    useEffect(() => {
        if (!wars.farms) dispatch(loadFarms());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (wars.farms === null) return <PageLoader />;

    const rowsFn: FormCardRowsFn = (farm) => {
        const stats = FarmsStatsService.getFarmStats(farm.contract, wars);
        return [
            { title: 'fight.players_count', value: stats.players.toString() },
            { title: 'fight.ducks_count', value: stats.ducksCount },
            { title: 'fight.total_wins_lap', value: stats.wins.toString() },
            // { title: 'fight.total_earned_lap', value: LapService.format(stats.earned) },
        ];
    };

    const farms = shuffle(wars.farms);

    return (
        <div className={classes.root}>
            <div className={classes.head}>
                <div className={classes.head__left}>
                    <h2 className={classes.head__title}>
                        <Trans i18nKey="fight.choose_farm_title" />
                    </h2>
                    <div className={classes.head__text}>
                        <Trans i18nKey="fight.choose_farms_text" />
                    </div>
                </div>
                {/* <div className={classes.head__right}> */}
                {/*    {stats.map((item, idx) => ( */}
                {/*        <div className='stats-item' key={idx}> */}
                {/*            <div className='stats-item__title'><Trans i18nKey={item.title} /></div> */}
                {/*            <div className={`stats-item__space ${classes.space}`} /> */}
                {/*            <div className='stats-item__value'> */}
                {/*                <span>{item.major}</span> */}
                {/*            </div> */}
                {/*        </div> */}
                {/*    ))} */}
                {/* </div> */}
            </div>
            <div className={classes.list}>
                {farms.map((farm) => (
                    <FarmCard
                        key={farm.contract}
                        farm={farm}
                        rowsFn={rowsFn}
                        onClick={onCardClick}
                        button="fight.choose_farm_button"
                    />
                ))}
            </div>
        </div>
    );
};

export default React.memo(Farms);
