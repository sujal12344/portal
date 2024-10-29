import { FC } from 'react';

import GameHeader from '$/components/layout/GameHeader';
import Header from '$/components/layout/Header';
import Sidebar from '$/components/layout/Sidebar';

import st from './Base.module.scss';
import useBaseData from './hooks';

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
