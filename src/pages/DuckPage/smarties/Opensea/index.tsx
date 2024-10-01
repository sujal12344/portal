import { FC, useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import getUrl from '$/utils/getUrl';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import Input from '$/components/common/Input';
import Button from '$/components/common/Button';
import { ETurtleTabs } from '$/types/turtle';

import { useOwnedByCurrentAddress } from '../../hooks';
import useSendToOpensea from './hooks';
import st from './Opensea.module.scss';

const Opensea: FC<{ owner: string }> = ({ owner }) => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { assetId = '' } = {} } = useDuckDetails(nftId);

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    const [addressInvalid, setAddressInvalid] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const [address, setAddress] = useState('');

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);

    const handleChange = useEffectiveCallback(({ currentTarget: { value } }) => {
        setAddressInvalid(false);
        setAddress(value);
    });

    const handleSend = useSendToOpensea({
        openseaAddress: address,
        assetId,
        disabled,
        onTradeSendStart: () => setDisabled(true),
        onTradeSendSuccess: async () => {
            await queryClient.invalidateQueries(['duck-details', nftId]);
            if (isDuck) {
                history.push(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
            } else {
                history.push(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));
            }
        },
        onTradeSendEnd: () => setDisabled(false),
        setOpenseaAddressInvalidState: setAddressInvalid,
    });

    return (
        <>
            <Input
                name="address"
                disabled={!isOwnedByCurrentAddress}
                value={address}
                label={t('duckpage.trade_tab.opensea.address')}
                state={addressInvalid ? 'invalid' : 'default'}
                onChange={handleChange}
            />

            {isOwnedByCurrentAddress && (
                <>
                    <Button fluid disabled={disabled} size="big" className={st.btn} onClick={handleSend}>
                        {t('duckpage.trade_tab.opensea.btn_text')}
                    </Button>

                    <p className={st.warningText}>{t('duckpage.trade_tab.opensea.warning')}</p>
                </>
            )}
        </>
    );
};

export default Opensea;
