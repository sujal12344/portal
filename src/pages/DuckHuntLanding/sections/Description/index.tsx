import { VFC } from 'react';
import { Trans } from 'react-i18next';

import arrowLeftIcon from '$/assets/sprite/full-arrow-left.svg';
import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';
import Icon from '$/components/common/Icon';

import st from './Description.module.scss';

const Description: VFC = () => (
    <div className={st.container}>
        <HuntText as="p" size="h5" className={st.text}>
            <Trans
                i18nKey="duck_hunt_landing.description.text"
                components={{
                    g: <Text color="green" />,
                    p: <Text color="magenta" />,
                    b: <Text color="blue" />,
                    y: <Text color="yellow" />,
                }}
            />
        </HuntText>

        <p className={st.start}>
            <Trans i18nKey="duck_hunt_landing.description.link" />
            <br />
            <Icon size="xs" className={st.arrow} item={arrowLeftIcon} />
        </p>
    </div>
);

export default Description;
