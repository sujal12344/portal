import cn from 'classnames';
import { Trans } from 'react-i18next';

import icoFullArrowLeft from '$/assets/sprite/full-arrow-left.svg';
import Icon from '$/components/common/Icon';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';

import st from './MobileControls.module.scss';

interface Props {
    show: boolean;
}

const MobileControls = ({ show }: Props): JSX.Element => (
    <div className={cn(st.mobileContainer, { [st.show]: show })}>
        <Title as="p" size="h2">
            <Trans ns="OnboardingPage" i18nKey="slides.welcome.nav.title" />
        </Title>

        <div className={st.row}>
            <button type="button" className={st.button}>
                <Icon item={icoFullArrowLeft} className={st.left} />
            </button>

            <button type="button" className={st.button}>
                <Icon item={icoFullArrowLeft} className={st.right} />
            </button>
        </div>

        <Text>
            <Trans
                ns="OnboardingPage"
                i18nKey="slides.welcome.nav.mobile"
                components={{
                    br: <br />,
                }}
            />
        </Text>
    </div>
);

export default MobileControls;
