import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import getUrl from '$/utils/getUrl';
import { ROUTES } from '$/constants';
import GuideEnum from '$/pages/GuidePage/config';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Switcher from '$/components/common/Switcher';
import ExternalLink from '$/components/common/ExternalLink';

import StrategyItem from '../StrategyItem';
import { EStrategies } from '../../types';
import st from './Strategies.module.scss';

interface IProps {
    className?: string;
}

const Strategies: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    const [maximizeReward, setMaximizeReward] = useState(false);

    return (
        <div className={className}>
            <Title size="h3" className={st.title}>
                <span>{t('marketplace.strategy')}</span>
            </Title>

            <StrategyItem type={EStrategies.JUST_TO_HAVE}>
                <Trans
                    i18nKey="marketplace.strategies.just_to_have.content"
                    components={{
                        blue: <Text color="blue" />,
                        guide: (
                            <ExternalLink
                                className={st.externalLink}
                                href={getUrl(ROUTES.GUIDE, { tab: GuideEnum.DUCKS })}
                            />
                        ),
                    }}
                />
            </StrategyItem>

            <StrategyItem type={EStrategies.FARMING}>
                <Trans
                    i18nKey="marketplace.strategies.farming.content"
                    components={{
                        blue: <Text color="blue" />,
                        magenta: <Text color="magenta" />,
                        br: <br />,
                        guide: (
                            <ExternalLink
                                className={st.externalLink}
                                href={getUrl(ROUTES.GUIDE, { tab: GuideEnum.MONETIZATION })}
                            />
                        ),
                    }}
                />
            </StrategyItem>

            <StrategyItem type={EStrategies.DUCK_WARS}>
                <Trans
                    i18nKey="marketplace.strategies.duck_wars.content"
                    components={{
                        blue: <Text color="blue" />,
                        magenta: <Text color="magenta" />,
                        br: <br />,
                        guide: (
                            <ExternalLink
                                className={st.externalLink}
                                href={getUrl(ROUTES.GUIDE, { tab: GuideEnum.PLAY_AND_EARN })}
                            />
                        ),
                    }}
                />

                <Switcher
                    checked={maximizeReward}
                    className={st.switcher}
                    onChange={() => setMaximizeReward(!maximizeReward)}
                >
                    {t('marketplace.strategies.duck_wars.maximize_reward')}
                </Switcher>
            </StrategyItem>

            <StrategyItem type={EStrategies.METARACE}>
                <Trans
                    i18nKey="marketplace.strategies.metarace.content"
                    components={{
                        blue: <Text color="blue" />,
                        magenta: <Text color="magenta" />,
                        br: <br />,
                        guide: (
                            <ExternalLink
                                className={st.externalLink}
                                href={getUrl(ROUTES.GUIDE, { tab: GuideEnum.PLAY_AND_EARN })}
                            />
                        ),
                    }}
                />
            </StrategyItem>

            <StrategyItem type={EStrategies.DUCK_HUNT}>
                <Trans
                    i18nKey="marketplace.strategies.duck_hunt.content"
                    components={{
                        blue: <Text color="blue" />,
                        magenta: <Text color="magenta" />,
                        br: <br />,
                        guide: (
                            <ExternalLink
                                className={st.externalLink}
                                href={getUrl(ROUTES.GUIDE, { tab: GuideEnum.PLAY_AND_EARN })}
                            />
                        ),
                    }}
                />
            </StrategyItem>

            <StrategyItem type={EStrategies.COLLECTION}>
                <Trans
                    i18nKey="marketplace.strategies.collection.content"
                    components={{ blue: <Text color="blue" /> }}
                />
            </StrategyItem>
        </div>
    );
};

export default Strategies;
