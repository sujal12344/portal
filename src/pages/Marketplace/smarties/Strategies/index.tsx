import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import GuideEnum from '$/pages/GuidePage/config';
import getUrl from '$/utils/getUrl';

import { EStrategies } from '../../types';
import StrategyItem from '../StrategyItem';
import st from './Strategies.module.scss';

interface IProps {
    className?: string;
}

const Strategies: FC<IProps> = ({ className }) => {
    const { t } = useTranslation('MarketplacePage');

    const [maximizeReward, setMaximizeReward] = useState(false);

    return (
        <div className={className}>
            <Title size="h3" className={st.title}>
                <span>{t('strategy')}</span>
            </Title>

            <StrategyItem type={EStrategies.JUST_TO_HAVE}>
                <Trans
                    ns={'MarketplacePage'}
                    i18nKey="strategies.just_to_have.content"
                    components={{
                        blue: <Text color="blue" />,
                        guide: (
                            <ExternalLink
                                className={st.externalLink}
                                href={getUrl(ROUTES.GUIDE, { tab: GuideEnum.ANIMALS })}
                            />
                        ),
                    }}
                />
            </StrategyItem>

            <StrategyItem type={EStrategies.FARMING}>
                <Trans
                    ns={'MarketplacePage'}
                    i18nKey="strategies.farming.content"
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

            <StrategyItem type={EStrategies.DUCK_HUNT}>
                <Trans
                    ns={'MarketplacePage'}
                    i18nKey="strategies.duck_hunt.content"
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
                    ns={'MarketplacePage'}
                    i18nKey="strategies.collection.content"
                    components={{ blue: <Text color="blue" /> }}
                />
            </StrategyItem>
        </div>
    );
};

export default Strategies;
