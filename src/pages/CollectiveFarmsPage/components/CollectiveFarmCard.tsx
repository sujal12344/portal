/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC } from 'react';
import { Button } from 'reactstrap';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import { urlString } from '$shared/utils';

import RewardsSparkLine from './RewardsSparkLine';

interface ICollectiveFarmType {
    title: string;
    description: string;
    imageUrl: string;
    address: string;
    shareTokenId: string;
    threshold: number;
    socials: Array<{ slug: string; link: string }>;
    fee: number;
    totalLiquidity: number;
    eggBalance: number;
    wavesBalance: number;
    participants: number;
    contract: string;
    cover: string;
    // eslint-disable-next-line camelcase
    locked_investments: boolean;
}

interface IProps {
    farm: ICollectiveFarmType & {
        user?: any;
        ducks?: any;
        payments?: any[];
    };
    investEgg: (contract: string) => void;
}

const CollectiveFarmCard: FC<IProps> = (props) => {
    const thresholdPassed = props.farm.totalLiquidity > props.farm.threshold * 1e8;
    const collectiveFarmLink = urlString(`/portfolio/${props.farm.contract}`, { pageTitle: props.farm.title });

    return (
        <div className="card-cover">
            <div className="card mb-4 collective-farms__card mt-4">
                <div className="card-body card-body duck-card-body">
                    <Link className="link-unstyled text-white" to={collectiveFarmLink}>
                        <h3
                            className="card-title text-white link-unstyled"
                            // eslint-disable-next-line react/no-danger
                            dangerouslySetInnerHTML={{ __html: props.farm.title }}
                        />
                    </Link>
                    {/* eslint-disable-next-line react/no-danger */}
                    <p className="card-text" dangerouslySetInnerHTML={{ __html: props.farm.description }} />
                    <div className="collective-farms__card--divider" />

                    {props.farm.user && props.farm.user.shareTokens > 0 && (
                        <>
                            <div className="collective-farms__card--params-title mt-5 mb-1">
                                <Trans i18nKey="collective_farms.investor_details" />
                            </div>
                            <div className="collective-farms__card--parameters-wrapper">
                                <div className="collective-farms__card--parameter">
                                    <span className="collective-farms__card--parameter-name">
                                        <Trans i18nKey="collective_farms.yours_total" />
                                    </span>
                                    <span className="collective-farms__card--parameter-underline" />
                                    <span className="collective-farms__card--parameter-value">
                                        {props.farm.user.shareTokens / 1e8} /{' '}
                                        {(props.farm.totalLiquidity / 1e8).toFixed(2)}
                                    </span>
                                </div>
                                <div className="collective-farms__card--parameter">
                                    <span className="collective-farms__card--parameter-name">
                                        <Trans i18nKey="collective_farms.your_share_of_capital" />
                                    </span>
                                    <span className="collective-farms__card--parameter-underline" />
                                    <span className="collective-farms__card--parameter-value">
                                        ~{props.farm.user.sharePercentage}% / {props.farm.ducks.shareInCapitalFormatted}
                                    </span>
                                </div>
                                {props.farm.user.totalEarned && (
                                    <div className="collective-farms__card--parameter">
                                        <span className="collective-farms__card--parameter-name">
                                            <Trans i18nKey="collective_farms.earned_egg" />
                                        </span>
                                        <span className="collective-farms__card--parameter-underline" />
                                        <span className="collective-farms__card--parameter-value">
                                            {props.farm.user.totalEarned / 1e8}
                                        </span>
                                    </div>
                                )}
                                <div className="collective-farms__card--parameter">
                                    <span className="collective-farms__card--parameter-name">
                                        <Trans i18nKey="collective_farms.egg_production_apy" />
                                    </span>
                                    <span className="collective-farms__card--parameter-underline" />
                                    <span className="collective-farms__card--parameter-value">
                                        {props.farm.ducks.eggProduction} ({props.farm.ducks.apy} %)
                                    </span>
                                </div>
                                <div className="collective-farms__card--parameter">
                                    <span className="collective-farms__card--parameter-name">
                                        <Trans i18nKey="collective_farms.egg_balance" />
                                    </span>
                                    <span className="collective-farms__card--parameter-underline" />
                                    <span className="collective-farms__card--parameter-value">
                                        {(props.farm.eggBalance / 1e8).toFixed(3)}
                                    </span>
                                </div>
                                <div className="collective-farms__card--parameter">
                                    <span className="collective-farms__card--parameter-name">
                                        <Trans i18nKey="collective_farms.waves_balance" />
                                    </span>
                                    <span className="collective-farms__card--parameter-underline" />
                                    <span className="collective-farms__card--parameter-value">
                                        {(props.farm.wavesBalance / 1e8).toFixed(3)}
                                    </span>
                                </div>
                                {props.farm.payments && props.farm.payments.length > 0 && (
                                    <RewardsSparkLine key={props.farm.contract} data={props.farm.payments} />
                                )}
                            </div>
                        </>
                    )}
                    <div
                        className={`collective-farms__card--params-title ${
                            props.farm.user && props.farm.user.shareTokens > 0 ? 'mt-3' : 'mt-5'
                        } mb-1`}
                    >
                        <Trans i18nKey="collective_farms.general_info" />
                    </div>
                    <div className="collective-farms__card--parameters-wrapper">
                        <div className="collective-farms__card--parameter">
                            <span className="collective-farms__card--parameter-name">
                                <Trans i18nKey="collective_farms.collected_egg" />{' '}
                                {thresholdPassed ? '' : <Trans i18nKey="collective_farms.threshold" />}
                            </span>
                            <span className="collective-farms__card--parameter-underline" />
                            <span className="collective-farms__card--parameter-value">
                                {(props.farm.totalLiquidity / 1e8).toFixed(2)}{' '}
                                {thresholdPassed ? '' : `/ ${props.farm.threshold}`}
                            </span>
                        </div>
                        <div className="collective-farms__card--parameter">
                            <span className="collective-farms__card--parameter-name">
                                <Trans i18nKey="collective_farms.participants" />
                            </span>
                            <span className="collective-farms__card--parameter-underline" />
                            <span className="collective-farms__card--parameter-value">{props.farm.participants}</span>
                        </div>
                        <div className="collective-farms__card--parameter">
                            <span className="collective-farms__card--parameter-name">
                                <Trans i18nKey="collective_farms.fee" />
                            </span>
                            <span className="collective-farms__card--parameter-underline" />
                            <span className="collective-farms__card--parameter-value">{props.farm.fee}%</span>
                        </div>
                        <div className="collective-farms__card--parameter">
                            <span className="collective-farms__card--parameter-name">
                                <Trans i18nKey="collective_farms.socials" />
                            </span>
                            <span className="collective-farms__card--parameter-underline" />
                            <span className="collective-farms__card--parameter-value">
                                {props.farm.socials.map((social) => (
                                    <a
                                        href={social.link}
                                        target="_blank"
                                        className="text-white"
                                        key={social.slug}
                                        rel="noreferrer"
                                    >
                                        <i className={`fa-1x ml-1 fab fa-${social.slug}`} />
                                    </a>
                                ))}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="card-footer">
                    <div className="card-actions__button-container">
                        {!props.farm.locked_investments && (
                            <Button className="card__button" onClick={() => props.investEgg(props.farm.contract)}>
                                <Trans i18nKey="collective_farms.invest" /> EGG
                            </Button>
                        )}
                        {props.farm.locked_investments && (
                            <p>
                                <Trans i18nKey="collective_farms.locked_invest" />
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CollectiveFarmCard;
