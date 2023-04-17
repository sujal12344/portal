import { VFC } from 'react';

import imgQrCode from '$/assets/img/hunt-qr-code.png';
import Text from '$/components/common/Text';
import IntroView from '$/components/duck-hunt/IntroView';

import st from './DesktopView.module.scss';

const DesktopView: VFC = () => (
    <div className={st.container}>
        <IntroView className={st.intro}>
            <div className={st.qrBlock}>
                <Text as="p" size="small" color="white" className={st.qrText}>
                    Open on mobile device
                </Text>
                <img src={imgQrCode} alt="" />
            </div>
        </IntroView>
    </div>
);

export default DesktopView;
