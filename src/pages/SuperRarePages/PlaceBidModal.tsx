import withReactContent from 'sweetalert2-react-content';
import { TFunction } from 'react-i18next';
import Swal from 'sweetalert2';
import { FC, useState } from 'react';
import 'rc-slider/assets/index.css';
import { Button } from 'reactstrap';

import { getAssetID } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';

import buyEggsService, { DepositAddressPairEnum } from '$/services/api/buy-eggs';
import { authService } from '$/services/authentication';
import { copyToClipboard, showErrorMessage, showSuccessMessage } from '$/services/utils';
import { apiService } from '$/services/apiService';

enum ModalStepsEnum {
    INITIAL,
    COPY_ADDRESS,
    WAIT_FOR_CONFIRMATIONS,
    SWAP_TOKENS_AND_PLACE_BID,
    SUCCESS,
}

enum ModalCurrenciesEnum {
    WAVES = 'WAVES',
    BTC = 'BTC',
    ETH = 'ETH',
    USDT = 'USDT',
}

const AssetIds = {
    ETH: {
        id: getAssetID('ETH'),
        decimals: DECIMALS.ETH,
    },
    BTC: {
        id: getAssetID('BTC'),
        decimals: DECIMALS.BTC,
    },
    USDT: {
        id: getAssetID('USDT'),
        decimals: DECIMALS.USDT,
    },
};

const SwalWithReact = withReactContent(Swal);

interface IProps {
    wavesPrice: number;
    buyOut: boolean;
    auctionId: auctionId;
    auth: { publicKey: string; userAddress: string; authType: string };
    t: TFunction;
}

const PlaceBidModalBody: FC<IProps> = (props) => {
    const {
        t,
        auth: { authType, userAddress, publicKey },
    } = props;
    const [step, setStep] = useState(ModalStepsEnum.INITIAL);
    const [selectedCurrency, setSelectedCurrency] = useState(ModalCurrenciesEnum.WAVES);
    const [bidSize, setBidSize] = useState(props.buyOut ? 15000 : 10);
    const [bidPriceInvalid, setBidPriceInvalid] = useState('');
    const [continueIsDisabled, setContinueIsDisabled] = useState(false);
    const [gatewayAddress, setGatewayAddress] = useState('');
    const [rates, setRates] = useState({
        BTC: 1,
        EGG: 1,
        ETH: 1,
        USDT: 1,
    });

    const getBuyOutPrice = (currency?: ModalCurrenciesEnum) => {
        let rate = 1;
        const calculateCurrency = currency || selectedCurrency;
        if (calculateCurrency === ModalCurrenciesEnum.WAVES) {
            return setBidSize(15000);
        }
        if (calculateCurrency === ModalCurrenciesEnum.BTC) {
            rate = rates.BTC;
        } else if (calculateCurrency === ModalCurrenciesEnum.ETH) {
            rate = rates.ETH;
        } else if (calculateCurrency === ModalCurrenciesEnum.USDT) {
            rate = rates.USDT;
        }
        const bouOutPrice = (15000 * props.wavesPrice * 1.05) / rate;
        if (props.buyOut) {
            setBidSize(parseFloat(bouOutPrice.toFixed(3)));
        }
    };

    const startCheckingBalance = () => {
        setInterval(async () => {
            const asset = AssetIds[selectedCurrency];
            const assetBalance = (await apiService.getAssetBalance(asset.id, userAddress)) as any;
            if (assetBalance.data.balance / asset.decimals > bidSize) {
                setStep(ModalStepsEnum.SWAP_TOKENS_AND_PLACE_BID);
                setContinueIsDisabled(false);
            }
        }, 5000);
    };

    const clickNextBtn = () => {
        if (step === ModalStepsEnum.INITIAL && selectedCurrency === ModalCurrenciesEnum.WAVES) {
            authService
                .placeBidCommon(authType, props.auctionId, Math.floor(bidSize * 1e8))
                .then(() => {
                    setStep(ModalStepsEnum.SUCCESS);
                })
                .catch((e) => {
                    showErrorMessage(t, e.message.toString(), e);
                    setBidPriceInvalid(e.toString());
                });
        } else if (step === ModalStepsEnum.INITIAL) {
            let addressType;
            switch (selectedCurrency) {
                case ModalCurrenciesEnum.BTC: {
                    addressType = DepositAddressPairEnum.BTC_BTC;
                    break;
                }
                case ModalCurrenciesEnum.ETH: {
                    addressType = DepositAddressPairEnum.ETH_ETH;
                    break;
                }
                case ModalCurrenciesEnum.USDT: {
                    addressType = DepositAddressPairEnum.USDT_BSC;
                    break;
                }
            }
            buyEggsService
                .getDepositAddress(publicKey, authType, addressType)
                .then((res) => {
                    setStep(ModalStepsEnum.COPY_ADDRESS);
                    setGatewayAddress(res.address);
                    // props.setStep(ModalStepsEnum.COPY_ADDRESS);
                })
                .catch((e) => {
                    setBidPriceInvalid(e.toString());
                });
        } else if (step === ModalStepsEnum.COPY_ADDRESS) {
            setContinueIsDisabled(true);
            setStep(ModalStepsEnum.WAIT_FOR_CONFIRMATIONS);
            startCheckingBalance();
        } else if (step === ModalStepsEnum.WAIT_FOR_CONFIRMATIONS) {
            // empty
        } else if (step === ModalStepsEnum.SWAP_TOKENS_AND_PLACE_BID) {
            const asset = AssetIds[selectedCurrency];
            const amount = Math.round(bidSize * asset.decimals);
            authService
                .makeBidForSpencer(authType, props.auctionId, asset.id, amount, props.buyOut)
                .then(() => {
                    showSuccessMessage(t, 'Congratulations! You have made a bid!');
                    setStep(ModalStepsEnum.SUCCESS);
                })
                .catch((e) => {
                    showErrorMessage(t, e.toString(), e);
                });
        }
    };

    const bidAmountChange = (e) => {
        const { value } = e.target;
        setBidSize(value);
    };

    buyEggsService.getRate().then(setRates);

    let bidSizeInUsd;
    if (selectedCurrency === ModalCurrenciesEnum.USDT) {
        bidSizeInUsd = bidSize;
    } else if (selectedCurrency === ModalCurrenciesEnum.WAVES) {
        bidSizeInUsd = bidSize * props.wavesPrice;
    } else {
        bidSizeInUsd = rates[selectedCurrency] * bidSize;
    }

    if (bidSizeInUsd < 100 && bidPriceInvalid === '') {
        setBidPriceInvalid('Bid size should be at least $100');
        setContinueIsDisabled(true);
    }
    if (bidSizeInUsd >= 100 && bidPriceInvalid !== '') {
        setBidPriceInvalid('');
        setContinueIsDisabled(false);
    }

    return (
        <div>
            <ul className="swal2-progress-steps">
                <li className={`swal2-progress-step-line ${step === ModalStepsEnum.INITIAL ? 'active' : ''}`} />
                <li className={`swal2-progress-step-line ${step === ModalStepsEnum.COPY_ADDRESS ? 'active' : ''}`} />
                <li
                    className={`swal2-progress-step-line ${
                        step === ModalStepsEnum.WAIT_FOR_CONFIRMATIONS ? 'active' : ''
                    }`}
                />
                <li
                    className={`swal2-progress-step-line ${
                        step === ModalStepsEnum.SWAP_TOKENS_AND_PLACE_BID ? 'active' : ''
                    }`}
                />
                <li className={`swal2-progress-step-line ${step === ModalStepsEnum.SUCCESS ? 'active' : ''}`} />
            </ul>
            {step === ModalStepsEnum.INITIAL && (
                <div className="pl-2 pr-2">
                    <div>
                        <Button
                            onClick={() => {
                                setSelectedCurrency(ModalCurrenciesEnum.WAVES);
                                getBuyOutPrice(ModalCurrenciesEnum.WAVES);
                            }}
                            className={`${selectedCurrency === ModalCurrenciesEnum.WAVES ? 'active' : ''} currency-btn`}
                        >
                            WAVES
                        </Button>
                        <Button
                            onClick={() => {
                                setSelectedCurrency(ModalCurrenciesEnum.BTC);
                                getBuyOutPrice(ModalCurrenciesEnum.BTC);
                            }}
                            className={`${selectedCurrency === ModalCurrenciesEnum.BTC ? 'active' : ''} currency-btn`}
                        >
                            BTC
                        </Button>
                        <Button
                            onClick={() => {
                                setSelectedCurrency(ModalCurrenciesEnum.ETH);
                                getBuyOutPrice(ModalCurrenciesEnum.ETH);
                            }}
                            className={`${selectedCurrency === ModalCurrenciesEnum.ETH ? 'active' : ''} currency-btn`}
                        >
                            ETH
                        </Button>
                        <Button
                            onClick={() => {
                                setSelectedCurrency(ModalCurrenciesEnum.USDT);
                                getBuyOutPrice(ModalCurrenciesEnum.USDT);
                            }}
                            className={`${selectedCurrency === ModalCurrenciesEnum.USDT ? 'active' : ''} currency-btn`}
                        >
                            USDT (ERC20)
                        </Button>
                    </div>

                    <label htmlFor="bid" className="mt-3">
                        Please specify amount
                    </label>
                    <div className="input-group">
                        <input
                            type="number"
                            placeholder="10,00000000"
                            id="bid"
                            autoComplete="false"
                            className={`form-control send-block__recipient-address with-waves ${
                                bidPriceInvalid !== '' ? 'is-invalid' : ''
                            }  ${props.buyOut ? 'text-black' : ''}`}
                            onChange={bidAmountChange}
                            step="1"
                            disabled={props.buyOut}
                            value={bidSize}
                            aria-describedby="bid-price-helper"
                            name="bidPrice"
                        />
                        <div className={`input-group-append ${bidPriceInvalid !== '' ? 'is-invalid' : ''}`}>
                            <span className="input-group-text">{selectedCurrency}</span>
                        </div>
                        {bidPriceInvalid !== '' && <div className="invalid-feedback">{bidPriceInvalid}</div>}
                    </div>
                    <div className="pt-2">
                        ≈{' '}
                        {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'USD',
                        }).format(bidSizeInUsd)}
                    </div>
                </div>
            )}
            {step === ModalStepsEnum.COPY_ADDRESS && (
                <div className="pl-2 pr-2">
                    <label htmlFor="bid" className="mt-3">
                        Please send specified amount of{' '}
                        <span
                            role="none"
                            className="selected-amount cursor-pointer"
                            onClick={() => {
                                copyToClipboard(bidSize);
                                showSuccessMessage(t, 'Successfully copied');
                            }}
                        >
                            {bidSize} <i className="fas fa-copy" />
                        </span>{' '}
                        {selectedCurrency} to the following address:
                    </label>
                    <div className="input-group">
                        <input
                            type="string"
                            id="address"
                            className="form-control send-block__recipient-address with-waves text-black"
                            value={gatewayAddress}
                            disabled
                            aria-describedby="bid-price-helper"
                            name="gatewayAddress"
                        />
                        <div
                            role="none"
                            onClick={() => {
                                copyToClipboard(gatewayAddress);
                                showSuccessMessage(t, 'Successfully copied');
                            }}
                            className="input-group-append cursor-pointer"
                        >
                            <span className="input-group-text text-white">
                                <i className="fas fa-copy" />
                            </span>
                        </div>
                    </div>
                    <div className="pt-2">
                        <i className="fas fa-exclamation-circle pr-2" style={{ color: '#D64422' }} />
                        Press Continue after sending assets. <br /> Arrival time is up to 20 m.
                    </div>
                </div>
            )}
            {step === ModalStepsEnum.WAIT_FOR_CONFIRMATIONS && (
                <div className="pt-2">
                    <div className="lds-ellipsis">
                        <div />
                        <div />
                        <div />
                        <div />
                    </div>
                    <div>
                        Please wait for the transaction to complete
                        <br /> <i className="fas fa-exclamation-circle pr-2" style={{ color: '#D64422' }} /> Arrival
                        time is up to {} m.
                    </div>
                </div>
            )}
            {step === ModalStepsEnum.SWAP_TOKENS_AND_PLACE_BID && (
                <div className="pt-2">
                    <h2 className="text-success">Congratulations!</h2>
                    <div className="text-white">
                        Now you have enough {selectedCurrency} to make a bid! The last step is to call the smart
                        contract for the auction!
                    </div>
                    <br />
                    <div>
                        <i className="fas fa-exclamation-circle pr-2 text-warning" />
                        Please note that your {selectedCurrency} will be <br /> swapped to WAVES using Swop.fi to make a
                        bid.
                    </div>
                </div>
            )}
            {step === ModalStepsEnum.SUCCESS && (
                <div className="pt-2">
                    <h2 className="text-success">Congratulations!</h2>
                    <div className="text-white">You have successfully placed a bid!</div>
                </div>
            )}
            {step !== ModalStepsEnum.SUCCESS && (
                <div className="swal2-actions" style={{ display: 'flex;' }}>
                    <button
                        type="button"
                        disabled={continueIsDisabled}
                        className="swal2-confirm swal2-styled"
                        onClick={clickNextBtn}
                        style={{ display: 'inline-block;' }}
                    >
                        Continue
                    </button>
                </div>
            )}
        </div>
    );
};

class PlaceBidModal {
    props: IProps;

    state: {
        step: ModalStepsEnum;
        modal: any;
        buyOut: boolean;
    };

    setStep = (step: number): void => {
        this.state.step = step;
        SwalWithReact.fire(this.getSwalParams());
    };

    getTexts = (): { title: string } => {
        switch (this.state.step) {
            default:
            case ModalStepsEnum.INITIAL: {
                return {
                    title: 'Choose currency',
                };
            }
            case ModalStepsEnum.COPY_ADDRESS: {
                return {
                    title: 'Enter amount',
                };
            }
        }
    };

    constructor(props: IProps) {
        this.props = props;
        this.state = {
            step: ModalStepsEnum.INITIAL,
            modal: null,
            buyOut: false,
        };
    }

    getSwalParams = (): {
        title: string;
        html: JSX.Element;
        showCloseButton: boolean;
        showLoaderOnConfirm: boolean;
        showConfirmButton: boolean;
        customClass: {
            container: string;
            popup: string;
            title: string;
        };
    } => ({
        title: 'Place a bid for SpencerX duck',
        html: (
            <PlaceBidModalBody
                buyOut={this.props.buyOut}
                wavesPrice={this.props.wavesPrice}
                auctionId={this.props.auctionId}
                auth={this.props.auth}
                t={this.props.t}
            />
        ),
        showCloseButton: true,
        showLoaderOnConfirm: true,
        showConfirmButton: false,
        customClass: {
            container: 'swal-modal-footer-blue-center',
            popup: 'pl-2 pr-2 pt-2 pb-4',
            title: 'swal-title',
        },
    });

    fire(): void {
        SwalWithReact.fire(this.getSwalParams()).then(() => {
            this.state.step++;
        });
    }
}

export default PlaceBidModal;
