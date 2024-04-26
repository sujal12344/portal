import React from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import ROUTES from '$/constants/routes';
import LinearBlock from '$/components/LinearBlock';

import classes from './FeedLimitBlock.module.css';

interface Props {
    maxToFeed: number;
    growth: number;
    feedNeeded: number;
}

const FeedLimitBlock = ({ maxToFeed, growth, feedNeeded }: Props): JSX.Element => {
    const { t } = useTranslation();
    return (
        <LinearBlock hidden={growth >= feedNeeded} title={t('duckling_page.blocks.feed_limit.title')}>
            <span>{maxToFeed}</span>
            <span className="yellow-color">
                <Link to="/hunt" className={classes.increaseLink}>
                    <Trans i18nKey="duckling_page.blocks.feed_limit.duck_hunt" />
                </Link>
            </span>
            <span className={classes.store_link}>
                <Link to={ROUTES.MARKETPLACE_OFFERS_STORE}>
                    <Trans i18nKey="duckling_page.blocks.feed_limit.store" />
                </Link>
            </span>
        </LinearBlock>
    );
};

export default FeedLimitBlock;
