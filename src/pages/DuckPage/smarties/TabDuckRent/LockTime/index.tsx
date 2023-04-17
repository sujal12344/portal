import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';
import ButtonGroup from '$/components/common/ButtonGroup';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import ContentBlock from '../../../components/ContentBlock';
import st from './LockTime.module.css';
import lockButtons from './lockButtons';
import useDuckRentHandlers from '../hooks/useDuckRentHandlers';

const LockTime: FC = () => {
    const { t } = useTranslation();

    const { setLockTime } = useDuckRentHandlers();

    const [buttonGroupData, setButtonGroupData] = useState(lockButtons);

    const selectBtn = useEffectiveCallback((id: string | number) => {
        setLockTime(Number(id));
        setButtonGroupData(
            buttonGroupData.map((btn) => {
                const newVal = btn;
                newVal.checked = btn.id === id;
                return newVal;
            }),
        );
    });

    return (
        <ContentBlock>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.rent_tab.lock_time.title')}
            </Title>
            <Title as="h4" size="h4" className={st.subtitle}>
                {t('duckpage.rent_tab.lock_time.subtitle')}
            </Title>

            <ButtonGroup roundMode buttons={buttonGroupData} selectBtn={selectBtn} />
        </ContentBlock>
    );
};

export default LockTime;
