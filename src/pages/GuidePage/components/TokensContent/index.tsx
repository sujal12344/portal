import { FC } from 'react';

import egg from './assets/egg.svg';
import rhombus from './assets/rhombus.svg';
import tokens from './assets/tokens.png';
import TokenItem from './TokenItem';
import st from './TokensContent.module.scss';

const spice = '/svg/spice.svg';
const vegg = '/svg/vegg.svg';
const pete = '/svg/DUCK-GGGGGGGG.svg';
const TokensContent: FC = () => (
    <div className={st.tokens}>
        <TokenItem type="main_token" imgSrc={egg} />
        <TokenItem type="transaction_token" imgSrc={rhombus} />
        <TokenItem type="share_token" imgSrc={tokens} />
        <TokenItem type="vEGG" imgSrc={vegg} />
        <TokenItem type="SPICE" imgSrc={spice} />
        <TokenItem type="PETE" imgSrc={pete} title="PETE" /> {/* Override the title here */}
    </div>
);

export default TokensContent;
