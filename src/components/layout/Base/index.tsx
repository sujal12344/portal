import React, { FC } from 'react';

import Sidebar from '$/components/layout/Sidebar';
import Header from '$/components/layout/Header';
import GameHeader from '$/components/layout/GameHeader';

import useBaseData from './hooks';
import st from './Base.module.scss';

const Base: FC = ({ children }) => {
    const isFullscreen = useBaseData();

    return (
        <div className={st.container}>
            {!isFullscreen && <Sidebar />}

            <div className={st.content}>
                {isFullscreen ? <GameHeader /> : <Header />}
                <main className={st.main}>{children}</main>
            </div>
        </div>
    );
};

export default Base;
