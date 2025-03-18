import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { generatePath, useLocation } from 'react-router';
import { useNavigate, useParams } from 'react-router-dom';

import Button from '$/components/common/Button';
import Input from '$/components/common/Input';
import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { EAnimalTabs } from '$/types/animal';
import { EDuckTabs } from '$/types/duck';

import useInitAuction from './hooks';
import st from './Marketplace.module.scss';
import { singularize } from '$shared/utils';
import { AnimalType } from '$shared/types/animals';

const Marketplace: FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId = '' } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const [, animalType, assetId] = pathname.split('/');

    const [initialPriceInvalid, setInitialPriceInvalid] = useState(false);
    const [buyoutPriceInvalid, setBuyoutPriceInvalid] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const [{ initialPrice, buyoutPrice, optionalComment }, setValues] = useState({
        initialPrice: '',
        buyoutPrice: '',
        optionalComment: '',
    });

    const handleInitAuction = useInitAuction({
        initialPrice: Number(initialPrice),
        instantPrice: Number(buyoutPrice),
        comment: optionalComment,
        assetId,
        disabled,
        animalType: singularize(animalType).toUpperCase() as AnimalType,
        onTradeSendStart: () => setDisabled(true),
        onTradeSendSuccess: async () => {
            await queryClient.invalidateQueries([`${animalType}-details`, nftId]);
            navigate(
                animalType === 'duck'
                    ? generatePath(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                    : generatePath(ROUTES[animalType.toUpperCase()], { nftId, tab: EAnimalTabs.MAIN }),
            );
        },
        onTradeSendEnd: () => setDisabled(false),
        setInitialPriceInvalidState: setInitialPriceInvalid,
        setInstantPriceInvalidState: setBuyoutPriceInvalid,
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
