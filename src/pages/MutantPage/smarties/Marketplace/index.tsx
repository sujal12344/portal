import { FC, useState } from 'react';
import { generatePath, useLocation } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import Input from '$/components/common/Input';
import Button from '$/components/common/Button';
import { ETurtleTabs } from '$/types/turtle';
import { EMutantTabs } from '$/types/mutant';
import useMutantDetails from '$/hooks/mutant/useMutantDetails';

import useInitAuction from './hooks';
import st from './Marketplace.module.scss';

const pathToRedirect = (nftId, isDuck, isMutant) => {
    if (isMutant) {
        return generatePath(ROUTES.MUTANT, { nftId, tab: EMutantTabs.MAIN });
    }

    return isDuck
        ? generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
        : generatePath(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN });
};

const Marketplace: FC = () => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');
    const isMutant = pathname.includes('mutant');

    const { data } = useMutantDetails(nftId);

    const [initialPriceInvalid, setInitialPriceInvalid] = useState(false);
    const [buyoutPriceInvalid, setBuyoutPriceInvalid] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const [{ initialPrice, buyoutPrice, optionalComment }, setValues] = useState({
        initialPrice: '',
        buyoutPrice: '',
        optionalComment: '',
    });
    const mutantId = data?.assetDetails.assetId;
    const handleInitAuction = useInitAuction({
        initialPrice: Number(initialPrice),
        instantPrice: Number(buyoutPrice),
        comment: optionalComment,
        assetId: mutantId || '',
        disabled,
        onTradeSendStart: () => setDisabled(true),
        onTradeSendSuccess: async () => {
            await queryClient.invalidateQueries(['mutant-details', nftId]);
            history.push(pathToRedirect(nftId, isDuck, isMutant));
        },
        onTradeSendEnd: () => setDisabled(false),
        setInitialPriceInvalidState: setInitialPriceInvalid,
        setInstantPriceInvalidState: setBuyoutPriceInvalid,
        isTurtle: !isDuck,
        isMutant,
    });

    const handleFieldChange = useEffectiveCallback(({ currentTarget: { name, value } }) => {
        setValues((oldValues) => ({ ...oldValues, [name]: value }));
    });

    const handleInitialChange = useEffectiveCallback(({ currentTarget: { name, value } }) => {
        setInitialPriceInvalid(false);
        setValues((oldValues) => ({ ...oldValues, [name]: value }));
    });

    const handleBuyoutChange = useEffectiveCallback(({ currentTarget: { name, value } }) => {
        setBuyoutPriceInvalid(false);
        setValues((oldValues) => ({ ...oldValues, [name]: value }));
    });

    return (
        <>
            <Input
                name="initialPrice"
                type="number"
                containerClassName={st.field}
                value={initialPrice}
                label={t('duckpage.trade_tab.marketplace.initial_price')}
                state={initialPriceInvalid ? 'invalid' : 'default'}
                onChange={handleInitialChange}
                postfix="WAVES"
            />

            <Input
                name="buyoutPrice"
                type="number"
                containerClassName={st.field}
                value={buyoutPrice}
                label={t('duckpage.trade_tab.marketplace.buyout_price')}
                state={buyoutPriceInvalid ? 'invalid' : 'default'}
                onChange={handleBuyoutChange}
                postfix="WAVES"
            />

            <Input
                name="optionalComment"
                containerClassName={st.field}
                value={optionalComment}
                label={t('duckpage.trade_tab.marketplace.optional_comment')}
                onChange={handleFieldChange}
            />

            <Button
                fluid
                className={st.field}
                disabled={disabled || initialPriceInvalid || buyoutPriceInvalid}
                size="big"
                onClick={handleInitAuction}
            >
                {t('duckpage.trade_tab.marketplace.btn_text')}
            </Button>
        </>
    );
};

export default Marketplace;
