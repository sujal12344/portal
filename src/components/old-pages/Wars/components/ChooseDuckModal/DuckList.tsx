import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import type { IDuckType } from '$shared/types';
import { DUCK_COLORS } from '$shared/constants';

import ducksService from '$/services/api/ducks';
import CaptchaService from '$/services/Wars/CaptchaService';
import GameApiService from '$/services/Wars/GameApiService';
import Achievements from '$/components/duck/Achievements';

import classes from './DuckList.module.sass';

const orderBy = (leftDuck: IDuckType, rightDuck: IDuckType) =>
    // eslint-disable-next-line no-nested-ternary
    leftDuck.rentedBy?.length && rightDuck.rentedBy?.length
        ? 0
        : // eslint-disable-next-line no-nested-ternary
        leftDuck.rentedBy?.length
        ? 1
        : rightDuck.rentedBy?.length
        ? -1
        : rightDuck.lvl - leftDuck.lvl;

interface DuckListProps {
    ducks: IDuckType[];
    fetchDucks: () => void;
    onDuckSelect: (duck: IDuckType) => void;
}

const DuckList: FC<DuckListProps> = ({ ducks, onDuckSelect, fetchDucks, children }) => {
    const tryChooseDuck = (duck: IDuckType) => {
        if (duck.rentedBy && duck.rentedBy.length > 0) return;
        const verification = CaptchaService.getVerification();
        if (!verification) throw new Error('there is no captcha challenge passed');
        GameApiService.tryChooseDuck(duck.assetId, verification).then(
            () => onDuckSelect(duck),
            () => {
                fetchDucks();
                alert('Duck has been already chosen');
            },
        );
    };

    return (
        <div className={classes.root}>
            {ducks.length === 0 ? (
                children
            ) : (
                <div className={classes.list}>
                    {ducks.sort(orderBy).map((duck) => {
                        const params = ducksService.getDuckParametersFromGenotype(duck.name) as any;
                        const isNotAvailable = !!duck.rentedBy && duck.rentedBy.length > 0;
                        const { achievements } = duck;

                        return (
                            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                            <div
                                role="button"
                                tabIndex={-1}
                                key={duck.assetId}
                                className={`${classes.duck} ${isNotAvailable ? classes.disabled : ''}`}
                                onClick={() => tryChooseDuck(duck)}
                            >
                                {isNotAvailable && (
                                    <p className={classes.disabled__text}>
                                        <Trans i18nKey="fight.locked_in_fight" />
                                    </p>
                                )}
                                <div
                                    className={classes.duck__bg}
                                    style={{
                                        backgroundColor: `#${DUCK_COLORS[params.color]}`,
                                        backgroundImage: `url(${params.duckDetails.image})`,
                                    }}
                                >
                                    <Achievements
                                        className="duck-card-achievements"
                                        items={achievements.a}
                                        itemClassName="duck-card-achievement"
                                    />

                                    <div className={classes.duck__lvl}>{duck.lvl} lvl</div>
                                    <div className={classes.duck__x}>+{duck.lvl * 10}%</div>
                                    <div className={classes.duck__rarity}>Rarity: {duck.rarity.toFixed(1)}%</div>
                                </div>
                                <h3>{duck.name.slice(5)}</h3>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default DuckList;
