import { SyntheticEvent, useMemo, useState } from 'react';

import AccordionContainer from '$/components/common/AccordionContainer';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './GuideSlide.module.scss';
import BuildCollectionContent from './components/BuildCollectionContent';
import BuildCollectionItem from './components/BuildCollectionItem';
import MoveAndEarnContent from './components/MoveAndEarnContent';
import MoveAndEarnItem from './components/MoveAndEarnItem';
import PassiveIncomeContent from './components/PassiveIncomeContent';
import PassiveIncomeItem from './components/PassiveIncomeItem';
import PlayAndEarnContent from './components/PlayAndEarnContent';
import PlayAndEarnItem from './components/PlayAndEarnItem';
import GuideEnum from './config';

const content = {
    [GuideEnum.PASSIVE_INCOME]: <PassiveIncomeContent />,
    [GuideEnum.PLAY_AND_EARN]: <PlayAndEarnContent />,
    [GuideEnum.MOVE_AND_EARN]: <MoveAndEarnContent />,
    [GuideEnum.BUILD_COLLECTION]: <BuildCollectionContent />,
};

const getItems = ({ activeId, handleClick }) => [
    { id: GuideEnum.PASSIVE_INCOME, item: <PassiveIncomeItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.PLAY_AND_EARN, item: <PlayAndEarnItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.MOVE_AND_EARN, item: <MoveAndEarnItem activeId={activeId} onClick={handleClick} /> },
    { id: GuideEnum.BUILD_COLLECTION, item: <BuildCollectionItem activeId={activeId} onClick={handleClick} /> },
];

const GuideSlide = (): JSX.Element => {
    const [activeTab, setActiveTab] = useState(GuideEnum.PASSIVE_INCOME);

    const handleClick = useEffectiveCallback(({ currentTarget }: SyntheticEvent<HTMLButtonElement>) => {
        setTimeout(() => {
            currentTarget.scrollIntoView();
        }, 100);

        setActiveTab(currentTarget.id as GuideEnum);
    });

    const summaries = useMemo(() => getItems({ activeId: activeTab, handleClick }), [activeTab, handleClick]);

    return (
        <AccordionContainer
            activeId={activeTab}
            details={content}
            summaries={summaries}
            summariesClassName={st.summaries}
        />
    );
};

export default GuideSlide;
