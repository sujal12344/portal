import { VFC } from 'react';

import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';

import st from './EarnedBlock.module.scss';

const EarnedBlock: VFC = () => (
    <div className={st.container}>
        <Text size="small" color="yellow">
            Total earned
        </Text>

        <HuntText as="p" size="h3">
            0.5000000
            <sup className={st.sup}>
                <HuntText as="span" size="h6">
                    $EGG
                </HuntText>
            </sup>
        </HuntText>

        <Text size="medium" color="white">
            ~$5
        </Text>
    </div>
);

export default EarnedBlock;
