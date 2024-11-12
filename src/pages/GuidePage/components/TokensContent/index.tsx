import { FC } from 'react';

import egg from './assets/egg.svg';
import rhombus from './assets/rhombus.svg';
import tokens from './assets/tokens.png';
import TokenItem from './TokenItem';
import st from './TokensContent.module.scss';

const TokensContent: FC = () => (
    <div className={st.tokens}>
        <TokenItem type="main_token" imgSrc={egg} />
        <TokenItem type="transaction_token" imgSrc={rhombus} />
        <TokenItem type="share_token" imgSrc={tokens} />
    </div>
);

export default TokensContent;
