import { EMutantTabs } from '$/types/mutant';

import TabFarming from './smarties/TabFarming';
import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';

const TABS = {
    [EMutantTabs.MAIN]: <TabMain />,
    [EMutantTabs.SEND]: <TabSend />,
    [EMutantTabs.FARMING]: <TabFarming />,
};

export default TABS;
