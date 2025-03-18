import { FC, SyntheticEvent, useMemo } from 'react';
import { withTranslation, WithTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

import AccordionContainer from '$/components/common/AccordionContainer';
import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import getUrl from '$/utils/getUrl';

import CollectiveFarmsContent from './components/CollectiveFarmsContent';
import CollectiveFarmsItem from './components/CollectiveFarmsItem';
import DucklingsContent from './components/DucklingsContent';
import DucklingsItem from './components/DucklingsItem';
import DucksContent from './components/AnimalsContent';
import AnimalsItem from './components/AnimalsItem';
import MonetizationContent from './components/MonetizationContent';
import MonetizationItem from './components/MonetizationItem';
import PlayAndEarnContent from './components/PlayAndEarnContent';
import PlayAndEarnItem from './components/PlayAndEarnItem';
import TokensContent from './components/TokensContent';
import TokensItem from './components/TokensItem';
import GuideEnum from './config';

const content = {
    [GuideEnum.PLAY_AND_EARN]: <PlayAndEarnContent />,
    [GuideEnum.TOKENS]: <TokensContent />,
    [GuideEnum.ANIMALS]: <DucksContent />,
    [GuideEnum.MONETIZATION]: <MonetizationContent />,
    [GuideEnum.DUCKLINGS]: <DucklingsContent />,
    [GuideEnum.COLLECTIVE_FARMS]: <CollectiveFarmsContent />,
};

const getItems = ({ activeId, handleClick }) => [
    { id: GuideEnum.ANIMALS, item: <AnimalsItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.TOKENS, item: <TokensItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.MONETIZATION, item: <MonetizationItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.DUCKLINGS, item: <DucklingsItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.PLAY_AND_EARN, item: <PlayAndEarnItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.COLLECTIVE_FARMS, item: <CollectiveFarmsItem activeId={activeId} onClick={handleClick} /> },
];

const Guide: FC<WithTranslation> = () => {
    const navigate = useNavigate();
    const { tab = GuideEnum.ANIMALS } = useParams<{ tab: GuideEnum }>();

    const handleClick = useEffectiveCallback(({ currentTarget: { id } }: SyntheticEvent<HTMLButtonElement>) => {
        navigate(`${getUrl(ROUTES.GUIDE, { tab: id })}pageTitle=Guide ${id}`);
    });

    const summaries = useMemo(() => getItems({ activeId: tab, handleClick }), [tab, handleClick]);

    return <AccordionContainer activeId={tab} details={content} summaries={summaries} />;
};

export default withTranslation()(Guide);
