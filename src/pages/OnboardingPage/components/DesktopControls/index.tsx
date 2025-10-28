import cn from 'classnames';
import { Trans } from 'react-i18next';

import Icon from '$/components/common/Icon';
import Text from '$/components/common/Text';

import st from './DesktopControls.module.scss';

const icoFullArrowLeft = '/img/assets/sprite/full-arrow-left.svg';

interface Props {
    className?: string;
}

const DesktopControls = ({ className }: Props): JSX.Element => (
    <div className={cn(st.container, className)}>
        <div className={st.arrows}>
            <div className={st.row}>
                <button disabled type="button" className={st.button}>
                    <Icon item={icoFullArrowLeft} className={st.left} />
                </button>

                <button disabled type="button" className={st.button}>
                    <Icon item={icoFullArrowLeft} className={st.right} />
                </button>
            </div>
        </div>

        <div>
            <Text as="p" className={st.text}>
                <Trans
                    ns="OnboardingPage"
                    i18nKey="slides.welcome.nav.desktop"
                    components={{
                        br: <br />,
                    }}
                />
            </Text>
        </div>
    </div>
);

export default DesktopControls;
