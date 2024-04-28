import { Link } from 'react-router-dom';
import React from 'react';
import { Trans } from 'react-i18next';

import { EGG_DECIMALS, TELEGRAM_LINK } from '$shared/constants';

import { Tabs } from '../misc';

export const TriggerBlock = (props): JSX.Element => {
    const body = (
        <div
            className={`card ${props.className ? props.className : ''}`}
            style={{
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                color: '#fff !important',
                borderRadius: '24px',
                border: '1px solid #353B47',
                textDecoration: 'none !important',
            }}
        >
            <div className="table-responsive">
                <table className="table">
                    <tbody>
                        <tr>
                            <td className="b0 wd-xs d-md-table-cell">
                                <a href="#">
                                    <img
                                        className="img-fluid thumb64"
                                        src={props.imageSrc}
                                        style={props.imgStyle}
                                        alt="Trigger block"
                                    />
                                </a>
                            </td>
                            <td className="b0">
                                <p className="h4 mt-0">
                                    <span className={`rounded badge px-3 py-1 mr-2 ${props.tagColor}`}>
                                        {props.tag}
                                    </span>
                                    {props.title}
                                </p>
                                <div className="text-muted">{props.description}</div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );

    if (!props.link) {
        return body;
    }
    if (props.openInNewWindow) {
        return (
            <a className="card-trigger-link" href={props.link} target="_blank" rel="noreferrer">
                {body}
            </a>
        );
    }
    return (
        <Link className="card-trigger-link" to={props.link}>
            {body}
        </Link>
    );
};

export const getTriggerBlocks = ({ state, props }): JSX.Element | undefined | null => {
    if (!state.loaded || !state.duckLastPrice) return null;
    if (!state.auth || !state.auth.address || state.auth.address !== state.address) return null;
    const userEggBalance = parseFloat(props.auth.eggsBalance);
    const duckPrice = state.duckLastPrice + 10000000 / EGG_DECIMALS;
    const breedableDucksCount = state.items[Tabs.AllDucks].length;
    if (state.items[Tabs.AllDucks].length === 0 && userEggBalance < duckPrice && state.activeTab === Tabs.AllDucks) {
        //    show ways how to get EGG
        return (
            <div>
                <h3 className="text-center">
                    {userEggBalance > 0 ? (
                        <Trans i18nKey="portfolio.you_have_no_ducks" />
                    ) : (
                        <Trans i18nKey="portfolio.you_have_no_ducks_and_eggs" />
                    )}
                </h3>
                <h4 className="text-center">
                    <Trans i18nKey="portfolio.common_ways_to_get_egg" />
                </h4>
                <div className="row">
                    <div className="col-sm-12 col-md-6">
                        <TriggerBlock
                            className="mt-4 trigger-block"
                            link={TELEGRAM_LINK}
                            openInNewWindow
                            title={state.t('portfolio.take_part_in_rounds')}
                            tag={state.t('portfolio.free')}
                            tagColor="bg-success-dark"
                            description={<Trans i18nKey="portfolio.take_part_in_rounds_description" />}
                            imgStyle={{
                                background: '#fff',
                                padding: '4px',
                                borderRadius: '100px',
                            }}
                            imageSrc="https://static.tildacdn.com/tild3036-3464-4334-a530-643433363463/image_34.png"
                        />
                    </div>
                    <div className="col-sm-12 col-md-6">
                        <TriggerBlock
                            className="mt-4 trigger-block"
                            link="https://swop.fi/exchange/3PNVFWopwCD9CgGXkpYWEY94oQ5XCAEXBmQ"
                            openInNewWindow
                            title={state.t('portfolio.buy_egg_on_swop')}
                            tag={state.t('portfolio.fast')}
                            tagColor="bg-primary"
                            description={<Trans i18nKey="portfolio.take_part_in_rounds_description" />}
                            imageSrc="/img/svgIcons/swop-logo.svg"
                            imgStyle={{
                                background: '#fff',
                                padding: '4px',
                                borderRadius: '100px',
                            }}
                        />
                    </div>
                </div>
            </div>
        );
    }
    if (state.activeTab === Tabs.AllDucks || state.activeTab === Tabs.OnFarming || state.activeTab === Tabs.OnSale) {
        //    show ways how to spend EGG on hatching
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const triggerBlockTips: any[] = [];
        if (userEggBalance > 5) {
            triggerBlockTips.push(
                <TriggerBlock
                    className="mt-1 trigger-block"
                    link="/incubator"
                    openInNewWindow={false}
                    title={state.t('portfolio.hatch_duck')}
                    tag={state.t('portfolio.tip')}
                    tagColor="bg-info"
                    description={<Trans i18nKey="portfolio.hatch_duck_description" />}
                    imageSrc="https://static.tildacdn.com/tild3239-6631-4262-b131-646232633639/image_35.png"
                    imgStyle={{
                        background: '#fff',
                        padding: '4px',
                        borderRadius: '100px',
                    }}
                />,
            );
        }
        if (breedableDucksCount > 1) {
            triggerBlockTips.push(
                <TriggerBlock
                    className="mt-1 trigger-block"
                    link="/breeding"
                    openInNewWindow={false}
                    title={state.t('portfolio.breed_ducks')}
                    tag={state.t('portfolio.tip')}
                    tagColor="bg-info"
                    description={<Trans i18nKey="portfolio.breed_ducks_description" values={{ breedableDucksCount }} />}
                    imageSrc="https://static.tildacdn.com/tild6135-3738-4264-b136-656333363839/image_36.png"
                    imgStyle={{
                        background: '#fff',
                        padding: '4px',
                        borderRadius: '100px',
                    }}
                />,
            );
        }
        if (breedableDucksCount === 1) {
            triggerBlockTips.push(
                <TriggerBlock
                    className="mt-1 trigger-block"
                    link="/marketplace"
                    openInNewWindow={false}
                    title={state.t('portfolio.find_pair')}
                    tag="TIP"
                    tagColor="bg-info"
                    description={<Trans i18nKey="portfolio.find_pair_description" />}
                    imageSrc="https://static.tildacdn.com/tild3239-6631-4262-b131-646232633639/image_35.png"
                    imgStyle={{
                        background: '#fff',
                        padding: '4px',
                        borderRadius: '100px',
                    }}
                />,
            );
        }
        if (
            state.items[Tabs.AllDucks].filter((duck) => !duck.onFarming && !duck.onSale && duck.rarity >= 30).length > 0
        ) {
            triggerBlockTips.push(
                <TriggerBlock
                    className="mt-1 trigger-block"
                    link={`/portfolio/${state.auth.address}/perches`}
                    openInNewWindow={false}
                    title={state.t('portfolio.start_farming')}
                    tag={state.t('portfolio.tip')}
                    tagColor="bg-info"
                    description={<Trans i18nKey="portfolio.start_farming_description" />}
                    imageSrc="https://waves.exchange/img/landing/what-egg.svg"
                    imgStyle={{
                        background: '#fff',
                        padding: '4px',
                        borderRadius: '100px',
                    }}
                />,
            );
        }

        triggerBlockTips.push(
            <TriggerBlock
                className="mt-1 trigger-block"
                link="https://waves.exchange/buycrypto/buyEGG"
                openInNewWindow
                title={state.t('portfolio.buy_egg_from_exchange')}
                tag={state.t('portfolio.tip')}
                tagColor="bg-info"
                description={<Trans i18nKey="portfolio.buy_egg_from_description" />}
                imageSrc="https://static.tildacdn.com/tild3362-3766-4066-b961-363162376463/image_38.png"
                imgStyle={{
                    background: '#fff',
                    padding: '4px',
                    borderRadius: '100px',
                }}
            />,
        );
        return (
            <div>
                {triggerBlockTips.length > 0 &&
                    triggerBlockTips[Math.floor(Math.random() * (triggerBlockTips.length - 1))]}
            </div>
        );
    }
};
