import React from 'react';
import cn from 'classnames';

import Info from '$/components/layout/DuckWarsBase/components/Sidebar/components/Info/Info';

import st from './Sidebar.module.scss';

const Sidebar = (): React.ReactElement => (
    <aside className={cn(st.sidebar)}>
        <Info />
    </aside>
);

export default Sidebar;
