import { FC } from 'react';

import egg from './assets/egg.svg';
import rhombus from './assets/rhombus.svg';
import tokens from './assets/tokens.png';
import spice from '$/assets/svg/spice.svg';
import vegg from '$/assets/svg/vegg.svg';
import pete from '$/assets/svg/DUCK-GGGGGGGG.svg';
import TokenItem from './TokenItem';
import st from './TokensContent.module.scss';
import { Ducks } from '$shared/constants/ducks';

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
