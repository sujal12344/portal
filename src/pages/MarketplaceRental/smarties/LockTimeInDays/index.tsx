import { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';

import ButtonGroup from '$/components/common/ButtonGroup';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useFilters } from '../../hooks';
import lockButtons from './lockButtons';

interface IProps {
    className?: string;
}

const setSelectedItem = (buttonGroupData, lockTimeInDays: string[] | null) =>
    buttonGroupData.map((btn) => {
        const newVal = btn;
        newVal.checked = lockTimeInDays?.includes(btn.id);
        return newVal;
    });

const LockTimeInDays: FC<IProps> = ({ className }) => {
    const { currentParam: lockTimeInDays = [], handleChangeParam: changeLockTimeInDays } = useFilters('lockTimeInDays');

    const [buttonGroupData, setButtonGroupData] = useState(() => setSelectedItem(lockButtons, lockTimeInDays));

    const handleChange = useEffectiveCallback((days) => {
        let updateLockTimeInDays;
        if (lockTimeInDays?.includes(days)) {
            updateLockTimeInDays = lockTimeInDays.filter((item) => days !== item);
        } else {
            updateLockTimeInDays = [...(lockTimeInDays ?? []), days];
        }
        changeLockTimeInDays(updateLockTimeInDays.sort((a, b) => Number(a) - Number(b)));
    });

    const selectBtn = useEffectiveCallback((id: string | number) => {
        handleChange(id);
    });

    useEffect(() => {
        if (lockTimeInDays) {
            setButtonGroupData(setSelectedItem(lockButtons, lockTimeInDays));
        }
    }, [setButtonGroupData, lockTimeInDays]);

    return (
        <div className={className}>
            <Title as="p" size="h3">
                <Trans
                    ns="MarketplaceRentalPage"
                    i18nKey="lock_time_in_days"
                    components={{ yellow: <Text color="yellow" /> }}
                />
            </Title>

            <ButtonGroup maxWidth="72px" roundMode buttons={buttonGroupData} selectBtn={selectBtn} type="checkbox" />
        </div>
    );
};

export default LockTimeInDays;
