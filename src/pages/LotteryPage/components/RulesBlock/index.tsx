import { FC, memo } from 'react';

import st from './RulesBlock.module.css';
import rules from './rules';

const RulesBlock: FC = () => (
    <section className={st.background}>
        <div className={st.content}>
            <h2 className={st.title}>Rules</h2>
            <ol className={st.grid}>
                {rules.map(({ title, description }) => (
                    <li className={st.box} key={title}>
                        <div>
                            <h3 className={st.boxTitle}>{title}</h3>
                            <div className={st.boxDescription}>{description}</div>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    </section>
);

export default memo(RulesBlock);
