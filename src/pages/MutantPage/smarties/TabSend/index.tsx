import { FC, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';

import Button from '$/components/common/Button';
import Input from '$/components/common/Input';
import Text from '$/components/common/Text';
import { ROUTES } from '$/constants';
import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EMutantTabs } from '$/types/mutant';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabSend.module.scss';

const TabSend: FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation('AnimalPage');

    const [recipient, setRecipient] = useState('');

    const { data } = useMutantDetails(nftId || '');

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const authType = useSelector(authTypeSelector);

    const handleChangeRecipient = useCallback(({ currentTarget: { value } }) => setRecipient(value), []);

    const handleSend = useEffectiveCallback(async () => {
        if (isAddress(recipient)) {
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.transferNft,
                    authType,
                    recipient,
                    data?.assetId,
                );

                await waitForTransaction();
                await queryClient.invalidateQueries({
                    queryKey: ['mutant-details', nftId ?? ''],
                });

                navigate(getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.MAIN }));

                showSuccessMessage(t, 'token_sent');
            } catch (err) {
                showError(err, t);
            }
        } else {
            showErrorMessage(t, 'Invalid address');
        }
    });

    if (!isOwnedByCurrentAddress) {
        return <Navigate to={getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.MAIN })} />;
    }

    return (
        <>
            <Header title={t('send_tab.title')} titleClassName={st.title} />

            <LockedIfBusy className={st.lockedContainer}>
                <Text as="p" className={st.warning}>
                    {t('send_tab.warning')}
                </Text>

                <Input
                    containerClassName={st.input}
                    name="address"
                    value={recipient}
                    label={t('send_tab.field_placeholder')}
                    onChange={handleChangeRecipient}
                />

                <Button fluid size="big" onClick={handleSend}>
                    {t('send_tab.button_text', { value: 0.001 })}
                </Button>
            </LockedIfBusy>
        </>
    );
};

export default TabSend;
