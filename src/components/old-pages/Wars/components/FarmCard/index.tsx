import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import type { IFarmType } from '$shared/types';

import classes from './FarmCard.module.sass';

export type FormCardRowsFn = (farm: IFarmType) => Array<{ title: string; value: string | number }>;

interface FarmCardProps {
    farm: IFarmType;
    button: string;
    onClick?: (farm: IFarmType) => void;
    rowsFn?: FormCardRowsFn;
    actionComponent?: any;
    widgetComponent?: any;
}
const FarmCard: FC<FarmCardProps> = ({ button, farm, rowsFn, onClick, actionComponent, widgetComponent }) => {
    const [{ link: communityLink }] = farm.socials;

    return (
        <div className={classes.root}>
            <div className={classes.cover} style={{ backgroundImage: `url(${farm.cover})` }} />

            <div className={classes.title}>
                {/* eslint-disable-next-line react/no-danger */}
                <div dangerouslySetInnerHTML={{ __html: farm.title }} />

                <a rel="noreferrer noopener" href={communityLink} target="_blank">
                    <Trans i18nKey="fight.community" /> <i className="fa fa-external-link-alt" />
                </a>
            </div>

            {widgetComponent || null}

            {!rowsFn ? null : (
                <div className={classes.info}>
                    {rowsFn(farm).map((item) => (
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
            )}
            <div className={classes.actionRow}>
                {actionComponent || (
                    <button
                        type="button"
                        onClick={() => onClick && onClick(farm)}
                        className={`btn btn-dark btn-lg ${classes.action}`}
                    >
                        <Trans i18nKey={button} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default FarmCard;
