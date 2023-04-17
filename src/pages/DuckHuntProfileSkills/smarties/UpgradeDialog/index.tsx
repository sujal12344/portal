import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { SkillNode, SkillType } from '$/types/hunt';
import { formatPercent } from '$/utils/formatNumber';

import st from './UpgradeDialog.module.scss';

type UpgradeDialogProps = {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: () => Promise<void>;
    selectedSkill: SkillNode;
    disabled?: boolean;
};

const UpgradeDialog: React.FC<UpgradeDialogProps> = ({ isOpen, onClose, onSubmit, selectedSkill, disabled }) => {
    const [isLoading, setLoading] = useState(false);
    const { t } = useTranslation();

    const { type, bonus } = selectedSkill.skill;
    const isDisabled = selectedSkill.state === 'disabled' || disabled;
    const isVisible = selectedSkill.state !== 'picked';

    const handleSubmit = useEffectiveCallback(() => {
        if (isDisabled) return;

        setLoading(true);
        onSubmit().finally(() => {
            setLoading(false);
            onClose();
        });
    });

    const handleClose = useEffectiveCallback(() => {
        if (!isLoading) {
            onClose();
        }
    });

    return (
        <Modal isShown={isOpen} overlayClassName={st.overlay} className={st.modal} onClose={handleClose}>
            <Title size="h2" className={st.title}>
                {t(`duck_hunt.dialog.${type}.title`)}
            </Title>
            <Text as="p">{t(`duck_hunt.dialog.${type}.description`)}</Text>
            <Text as="p" color="yellow" uppercase size="large" className={st.profit}>
                {t(`duck_hunt.dialog.${type}.bonus`, {
                    bonus: type === SkillType.Stealing ? formatPercent(bonus) : bonus,
                })}
            </Text>

            {isVisible && (
                <Button fluid size="medium" disabled={isDisabled} onClick={handleSubmit} color="yellow">
                    {!isLoading ? 'Upgrade' : 'Loading...'}
                </Button>
            )}
        </Modal>
    );
};

export default UpgradeDialog;
