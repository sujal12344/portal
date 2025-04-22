import { FC, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';

import Button from '$/components/common/Button';
import Input from '$/components/common/Input';
import Text from '$/components/common/Text';
import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { DuckTabsProps } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabSend.module.scss';

const TabSend: FC<DuckTabsProps> = ({ data }: DuckTabsProps) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const [recipient, setRecipient] = useState('');

    const { assetId } = data;

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(data.owner);
    const authType = useSelector(authTypeSelector);

    const handleChangeRecipient = useCallback(({ currentTarget: { value } }) => setRecipient(value), []);

    const handleSend = useEffectiveCallback(async () => {
        if (isAddress(recipient)) {
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.transferNft,
                    authType,
                    recipient,
                    assetId,
                );

                await waitForTransaction();
                await queryClient.invalidateQueries(['duck-details', nftId]);

                if (isDuck) {
                    navigate(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
                } else {
                    navigate(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));
                }

                showSuccessMessage(t, 'duckpage.token_sent');
            } catch (err) {
                showError(err, t);
            }
        } else {
            showErrorMessage(t, 'Invalid address');
        }
    });

    if (!isOwnedByCurrentAddress) {
        return <Navigate to={getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })} />;
    }

    return (
        <>
            <Header title={t('duckpage.send_tab.title')} titleClassName={st.title} />

            <LockedIfBusy data={data} className={st.lockedContainer}>
                <Text as="p" className={st.warning}>
                    {t('duckpage.send_tab.warning')}
                </Text>

                <Input
                    containerClassName={st.input}
                    name="address"
                    value={recipient}
                    label={t('duckpage.send_tab.field_placeholder')}
                    onChange={handleChangeRecipient}
                />

                <Button fluid size="big" onClick={handleSend}>
                    {t('duckpage.send_tab.button_text', { value: 0.001 })}
                </Button>
            </LockedIfBusy>
        </>
    );
};

export default TabSend;
