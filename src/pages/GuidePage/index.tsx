import { FC, SyntheticEvent, useMemo } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { WithTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import getUrl from '$/utils/getUrl';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import AccordionContainer from '$/components/common/AccordionContainer';

import GuideEnum from './config';
import PlayAndEarnItem from './components/PlayAndEarnItem';
import TokensItem from './components/TokensItem';
import DucksItem from './components/DucksItem';
import MonetizationItem from './components/MonetizationItem';
import DucklingsItem from './components/DucklingsItem';
import CollectiveFarmsItem from './components/CollectiveFarmsItem';
import CollectiveFarmsContent from './components/CollectiveFarmsContent';
import PlayAndEarnContent from './components/PlayAndEarnContent';
import TokensContent from './components/TokensContent';
import DucksContent from './components/DucksContent';
import DucklingsContent from './components/DucklingsContent';
import MonetizationContent from './components/MonetizationContent';

const content = {
    [GuideEnum.PLAY_AND_EARN]: <PlayAndEarnContent />,
    [GuideEnum.TOKENS]: <TokensContent />,
    [GuideEnum.DUCKS]: <DucksContent />,
    [GuideEnum.MONETIZATION]: <MonetizationContent />,
    [GuideEnum.DUCKLINGS]: <DucklingsContent />,
    [GuideEnum.COLLECTIVE_FARMS]: <CollectiveFarmsContent />,
};

const getItems = ({ activeId, handleClick }) => [
    { id: GuideEnum.DUCKS, item: <DucksItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.TOKENS, item: <TokensItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.MONETIZATION, item: <MonetizationItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.DUCKLINGS, item: <DucklingsItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.PLAY_AND_EARN, item: <PlayAndEarnItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.COLLECTIVE_FARMS, item: <CollectiveFarmsItem activeId={activeId} onClick={handleClick} /> },
];

const Guide: FC<WithTranslation> = () => {
    const { tab = GuideEnum.DUCKS } = useParams<{ tab: GuideEnum }>();
    const history = useHistory();

    const handleClick = useEffectiveCallback(({ currentTarget: { id } }: SyntheticEvent<HTMLButtonElement>) => {
        history.replace(`${getUrl(ROUTES.GUIDE, { tab: id })}pageTitle=Guide ${id}`);
    });

    const summaries = useMemo(() => getItems({ activeId: tab, handleClick }), [tab, handleClick]);

    return <AccordionContainer activeId={tab} details={content} summaries={summaries} />;
};

export default Guide;
