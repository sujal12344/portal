import React, { FC } from 'react';

import useWindowSize from '$/hooks/useWindowSize';
import Wrap from '$/components/common/Wrap';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import styles from './Base.module.scss';

const DuckWarsBase: FC = ({ children }) => {
    const { width } = useWindowSize();
    const isMobile = width < 1024;

    return (
        <section className={styles.bg}>
            <Header isMobile={isMobile} />
            <Wrap isFullWidth className={styles.wrap}>
                <main className={styles.main}>
                    <Sidebar />
                    <div className={styles.content}>{children}</div>
                </main>
            </Wrap>
        </section>
    );
};

export default DuckWarsBase;
