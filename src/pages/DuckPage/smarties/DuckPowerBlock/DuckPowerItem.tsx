import React from 'react';
import { useTranslation } from 'react-i18next';

import brilliantImg from '$/assets/img/brilliant.png';
import Text from '$/components/common/Text';

import st from './DuckPowerBlock.module.scss';

interface Props {
    title: string;
    value: string | number;
    withBrilliant?: boolean;
}

const DuckPowerItem = (props: Props): JSX.Element => {
    const { t } = useTranslation();
    const { title, withBrilliant, value } = props;

    return (
        <div key="title" className={st.dataItem}>
            <div className={st.dataTitle}>
                {withBrilliant && <img className={st.brilliant} src={brilliantImg} alt="brilliant" />}

                <Text transparent size="small">
                    {t(title)}
                </Text>
            </div>

            <Text as="p" size="large" color="white" className={st.dataValue}>
                {value}
            </Text>
        </div>
    );
};

export default DuckPowerItem;
