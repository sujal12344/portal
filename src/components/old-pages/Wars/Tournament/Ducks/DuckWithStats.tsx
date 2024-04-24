import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import type { IDuckParamsFromGenotype, IDucksStatsItem } from '$shared/types';
import { DUCK_COLORS } from '$shared/constants';

import LapService from '$/services/Wars/LapService';
import ducksService from '$/services/api/ducks';

import classes from './DuckWithStats.module.sass';

interface DuckWithStatsProps {
    overall?: boolean;
    duck: IDucksStatsItem;
}

type DuckParams = IDuckParamsFromGenotype;

const DuckWithStats: FC<DuckWithStatsProps> = ({ duck, overall }) => {
    const duckParams = overall
        ? ({} as DuckParams)
        : (ducksService.getDuckParametersFromGenotype(duck.name) as DuckParams);
    const stats: Array<{ title: string; value: string | number }> = [
        { title: 'fight.matches', value: duck.games || 0 },
        { title: 'fight.wins', value: duck.wins || 0 },
        { title: 'fight.loses', value: duck.loses || 0 },
        { title: 'fight.draws', value: duck.draw || 0 },
        { title: 'fight.earned', value: LapService.format(duck.earned) || 0 },
    ];
    return (
        <div className={classes.root}>
            <div className={classes.duck}>
                <div
                    className={`${classes.duck__bg} ${overall ? classes.overall : ''}`}
                    style={{
                        backgroundColor: `#${DUCK_COLORS[duckParams?.color]}`,
                        backgroundImage: `url(${duckParams?.duckDetails?.image})`,
                    }}
                />
                {overall ? null : (
                    <>
                        <div className={classes.duck__lvl}>{duck.lvl ? `${duck.lvl} lvl` : '–'}</div>
                        <div className={classes.duck__x}>{duck.lvl ? `${100 * duck.lvl}%` : '–'}</div>
                    </>
                )}
                <h3>{overall ? <Trans i18nKey="fight.overall" /> : <span>{duck.name.slice(5)}</span>}</h3>
            </div>
            <div className={classes.stats}>
                {stats.map((item) => (
                    <div className="stats-item" key={item.value}>
                        <div className="stats-item__title">
                            <Trans i18nKey={item.title} />
                        </div>
                        <div className="stats-item__space" />
                        <div className="stats-item__value">
                            <span>{item.value}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DuckWithStats;
