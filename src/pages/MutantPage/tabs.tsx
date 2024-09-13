import React from 'react';

import { EMutantTabs } from '$/types/mutant';

import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';
import TabFarming from './smarties/TabFarming';

const TABS = {
    [EMutantTabs.MAIN]: <TabMain />,
    [EMutantTabs.SEND]: <TabSend />,
    [EMutantTabs.FARMING]: <TabFarming />,
};

export default TABS;
