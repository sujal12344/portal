import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { checkLivenessQueryKey } from '$/hooks/hunt/useCheckLiveness';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { useToggleOpen } from '$/hooks/useToggleOpen';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import Camera from './Camera';
import classes from './VerificationDialog.module.css';

interface Props {
    onClose?: () => void;
    emoji: string;
}

const VerificationDialog = ({ emoji, onClose = () => {} }: Props): JSX.Element | null => {
    const { userAddress, requireSignature, publicKey } = useAuth();
    const { t } = useTranslation();

    const { ref, setOpen } = useToggleOpen((opened: boolean) => {
        if (!opened) {
            onClose?.();
        }
    });

    const [loading, setLoading] = useState(false);
    const invalidateQueryCache = useInvalidateQueryCache(checkLivenessQueryKey(userAddress));

    useEffect(() => {
        setOpen(true);
    }, [setOpen]);

    const onConfirm = useEffectiveCallback(async (image) => {
        setLoading(true);

        const { signature, timestamp } = await requireSignature();
        duckHuntService
            .gesturesDetection({ address: userAddress, image, signature, timestamp, publicKey })
            .then((res) => {
                if (res.status === 'ok') {
                    showSuccessMessage(t, 'Verification passed');
                    invalidateQueryCache();
                    return;
                }
                if (res.status === 'failed') {
                    showErrorMessage(t, 'Verification failed, please try again');
                }
            })
            .finally(() => {
                setLoading(false);
            });
    });

    return (
        <div ref={ref} className={classes.root}>
            <div className={classes.content}>
                <div className={classes.header}>Liveness check</div>
                <Camera onConfirm={onConfirm} loading={loading} />
                <div className={classes.footer}>
                    <div>{emoji}</div>
                    <div className={classes.footerText}>Show the gesture</div>
                </div>
            </div>
        </div>
    );
};

export default VerificationDialog;
