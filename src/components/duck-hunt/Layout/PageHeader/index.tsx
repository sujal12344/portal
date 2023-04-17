import { VFC } from 'react';

import BackLink from '$/components/common/BackLink';
import Text from '$/components/common/Text';

import st from './PageHeader.module.scss';

interface Props {
    title?: string;
}

const PageHeader: VFC<Props> = ({ title }) => (
    <div className={st.container}>
        <BackLink className={st.link} />

        {title && (
            <Text as="p" size="large">
                {title}
            </Text>
        )}
    </div>
);

export default PageHeader;
