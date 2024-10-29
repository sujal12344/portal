import { VFC } from 'react';

import BackLink from '$/components/common/BackLink';
import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';

import st from './PageHeader.module.scss';

const PageHeader: VFC = () => (
    <div className={st.container}>
        <BackLink className={st.backLink} />

        <HuntText thin size="h2">
            Get $EGG
        </HuntText>

        <Text as="p" size="medium" className={st.text}>
            You have not enough
            <br />
            EGG token
        </Text>
    </div>
);

export default PageHeader;
