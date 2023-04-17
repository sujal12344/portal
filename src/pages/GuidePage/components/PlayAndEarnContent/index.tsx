import { FC } from 'react';

import LINKS from './config';
import st from './PlayAndEarnContent.module.scss';

const PlayAndEarnContent: FC = () => (
    <div className={st.metaverse}>
        {LINKS.map(({ imgSrc, link }) => (
            <a className={st.item} key={link} href={link} target="_blank" rel="noreferrer">
                <img src={imgSrc} alt="" />
            </a>
        ))}
    </div>
);

export default PlayAndEarnContent;
