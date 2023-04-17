import { Trans } from 'react-i18next';
import cn from 'classnames';

import icoFullArrowLeft from '$/assets/sprite/full-arrow-left.svg';
import Text from '$/components/common/Text';
import Icon from '$/components/common/Icon';

import st from './DesktopControls.module.scss';

interface Props {
    className?: string;
}

const DesktopControls = ({ className }: Props): JSX.Element => (
    <div className={cn(st.container, className)}>
        <div className={st.arrows}>
            <div className={st.row}>
                <button disabled type="button" className={st.button}>
                    <Icon item={icoFullArrowLeft} className={st.top} />
                </button>
            </div>

            <div className={st.row}>
                <button disabled type="button" className={st.button}>
                    <Icon item={icoFullArrowLeft} className={st.left} />
                </button>

                <button disabled type="button" className={st.button}>
                    <Icon item={icoFullArrowLeft} className={st.bottom} />
                </button>

                <button disabled type="button" className={st.button}>
                    <Icon item={icoFullArrowLeft} className={st.right} />
                </button>
            </div>
        </div>

        <div>
            <Text as="p" className={st.text}>
                <Trans
                    i18nKey="onboarding.slides.welcome.nav.desktop"
                    components={{
                        br: <br />,
                    }}
                />
            </Text>
        </div>
    </div>
);

export default DesktopControls;
