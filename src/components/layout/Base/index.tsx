import { FC } from 'react';

import Header from '$/components/layout/Header';
import Sidebar from '$/components/layout/Sidebar';

import st from './Base.module.scss';

const Base: FC = ({ children }) => {
    return (
        <div className={st.container}>
            <Sidebar />

            <div className={st.content}>
                <Header />
                <main className={st.main}>{children}</main>
            </div>
        </div>
    );
};

export default Base;
