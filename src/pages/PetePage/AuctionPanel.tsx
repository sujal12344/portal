import { ChangeEvent, useCallback } from 'react';
import { Trans } from 'react-i18next';
import { Alert } from 'reactstrap';
import { useRecoilState, useRecoilValue } from 'recoil';

import { convertMarketplaceFee } from '$shared/domain/marketplace';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import usePageData from './hooks/usePageData';
import {
    commentAtom,
    initialPriceAtom,
    initialPriceInvalidAtom,
    instantPriceAtom,
    instantPriceInvalidAtom,
} from './state/form-elements';
import { disabledFormAtom, sellForEggAtom } from './state/view-states';
import { fixedCurrency } from './utils';
import Labeled from '../ArtefactPage/components/Labeled';

const AuctionPanel = (): JSX.Element | null => {
    const { pete: item } = usePageData();
    const { data: feeAmount } = useOracleStaticValue('marketPlaceFeeArtefacts');
    const [initialPrice, setInitialPrice] = useRecoilState(initialPriceAtom);
    const [initialPriceInvalid, setInitialPriceInvalid] = useRecoilState(initialPriceInvalidAtom);
    const [instantPrice, setInstantPrice] = useRecoilState(instantPriceAtom);
    const [instantPriceInvalid, setInstantPriceInvalid] = useRecoilState(instantPriceInvalidAtom);
    const [comment, setComment] = useRecoilState(commentAtom);
    const sellForEgg = useRecoilValue(sellForEggAtom);
    const disabledForm = useRecoilValue(disabledFormAtom);

    const changeInitialPrice = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            const { value } = e.target;

            setInitialPrice(value.replace(',', '.'));
            setInitialPriceInvalid(false);
        },
        [setInitialPrice, setInitialPriceInvalid],
    );
    const changeInstantPrice = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            const { value } = e.target;

            setInstantPrice(value.replace(',', '.'));
            setInstantPriceInvalid(false);
        },
        [setInstantPrice, setInstantPriceInvalid],
    );
    const changeComment = useCallback(
        (e: ChangeEvent<HTMLTextAreaElement>) => {
            const { value } = e.target;

            setComment(value);
        },
        [setComment],
    );

    if (!item) {
        return null;
    }

    const { name } = item;

    return (
        <div className="main-info">
            <div className="main-info__header">
                <h2 className="main-info__title">
                    <Trans ns="AnimalPage" i18nKey="start_auction" />
                </h2>
            </div>
            <div className="main-info__address">
                <Trans i18nKey="common.for" /> {name}
            </div>
            <div className="send-block">
                <Alert color="info text-center" style={{ fontSize: '16px' }}>
                    <Trans
                        i18nKey="artefact.fee_warning"
                        values={{ feeAmount: typeof feeAmount === 'number' ? convertMarketplaceFee(feeAmount) : '-' }}
                    />
                </Alert>

                <label htmlFor="initial-price">
                    <Trans i18nKey="duck_item.initial_price" ns="MarketplacePage" />
                </label>
                <div className="input-group ">
                    <input
                        type="number"
                        placeholder="10,00000000"
                        id="initial-price"
                        autoComplete="off"
                        className={`form-control send-block__recipient-address with-waves ${
                            initialPriceInvalid ? 'is-invalid' : ''
                        }`}
                        disabled={disabledForm}
                        onChange={changeInitialPrice}
                        step="0.01"
                        value={initialPrice}
                        aria-describedby="initial-price-helper"
                        name="initialPrice"
                    />
                    <div className={`input-group-append ${initialPriceInvalid ? 'is-invalid' : ''}`}>
                        <span className="input-group-text"> {sellForEgg ? 'EGG' : 'WAVES'}</span>
                    </div>
                </div>
                <small id="initial-price-helper" className="form-text send-block__note">
                    <Trans i18nKey="duck_item.initial_price_description" ns="MarketplacePage" />
                </small>

                <label htmlFor="instant-price" style={{ marginTop: '24px' }}>
                    <Trans ns="AnimalPage" i18nKey="auction.buyout_price" />
                </label>
                <div className="input-group ">
                    <input
                        type="number"
                        placeholder="10,00000000"
                        id="instant-price"
                        autoComplete="off"
                        className={`form-control send-block__recipient-address with-waves ${instantPriceInvalid ? 'is-invalid' : ''}`}
                        disabled={disabledForm}
                        onChange={changeInstantPrice}
                        step="0.01"
                        value={instantPrice}
                        aria-describedby="instant-price-helper"
                        name="instantPrice"
                    />
                    <div className={`input-group-append ${instantPriceInvalid ? 'is-invalid' : ''}`}>
                        <span className="input-group-text"> {sellForEgg ? 'EGG' : 'WAVES'}</span>
                    </div>
                </div>
                <small id="instant-price-helper" className="form-text send-block__note">
                    <Trans ns="AnimalPage" i18nKey="auction.buyout_price_description" />
                </small>

                <label htmlFor="instant-price" style={{ paddingTop: '24px' }}>
                    <Trans ns="AnimalPage" i18nKey="auction.comment_label" />
                </label>
                <textarea
                    disabled={disabledForm}
                    value={comment}
                    onChange={changeComment}
                    className="form-control"
                    name="comment"
                />
                <span className="form-text send-block__note">
                    <Trans ns="AnimalPage" i18nKey="auction.comment_description" />
                </span>

                <Labeled i18nKey="common.transaction_fee" value={fixedCurrency(0.005, 'WAVES')} />
            </div>
        </div>
    );
};

export default AuctionPanel;
