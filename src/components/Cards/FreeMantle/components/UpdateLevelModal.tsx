import Slider from 'rc-slider';
import { FC, useState } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { int } from '$shared/utils';

import couponsService from '$/services/api/coupons';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import 'rc-slider/assets/index.css';
import { IWithTranslation } from '../../../old-pages/common.types';
import transactionService from '$/services/api/transaction';
import mantleService from '$/services/MantleService';
import { Trans, useTranslation } from 'react-i18next';

const SwalWithReact = withReactContent(Swal);

interface IProps extends IWithTranslation {
    currentLevel: number;
    userAddress: addressId;
    artefactId: string;
    authType?: string;
    alreadyInvested: number;
}

interface IBodyProps extends IProps {
    onChangeSliderValue: (val: number) => void;
}

const UpgradeMantleBody: FC<IBodyProps> = (props) => {
    const [selectedLevel, setSelectedLevel] = useState(0);
    const [selectedLevelPrice, setSelectedLevelPrice] = useState(0);
    const { t } = useTranslation();

    const setLevel = (val: number) => {
        if (val === selectedLevel) return;
        setSelectedLevel(val);
        const temp =
            Math.ceil(
                (mantleService.calculatePriceForLevel(val) - mantleService.calculatePriceForLevel(props.currentLevel)) *
                    100,
            ) / 100;
        setSelectedLevelPrice(temp);
        props.onChangeSliderValue(val);
    };

    if (!selectedLevel) setLevel(props.currentLevel + 1);

    return (
        <div>
            <div className="pl-2 pr-2 update-level-modal">
                {t('mantle.update_level_modal.current_level')} {props.currentLevel}
                <br />
                {t('mantle.update_level_modal.new_level')} {selectedLevel}
                <Slider
                    min={props.currentLevel + 1}
                    step={1}
                    max={339}
                    onChange={setLevel}
                    defaultValue={selectedLevel}
                />
                <p
                    style={{ marginBottom: '10px' }}
                >{`${t('mantle.update_level_modal.selected_level_price')} ${selectedLevelPrice}`}</p>
                <p className="muted">
                    <Trans
                        i18nKey="mantle.update_level_modal.upgrade_mantle_warning"
                        components={{ br: <br /> }}
                    />{' '}
                </p>
            </div>
        </div>
    );
};

export const fireUpgradeMantleModal = async ({
    t,
    authType,
    currentLevel,
    artefactId,
    userAddress,
    alreadyInvested,
}: IProps) => {
    let newLevel = currentLevel + 1;
    let toPay = int(0);

    const setToPay = () => {
        toPay = int(
            Math.ceil(
                (mantleService.calculatePriceForLevel(newLevel) - mantleService.calculatePriceForLevel(currentLevel)) *
                    100,
            ) * 1e6,
        );
    };

    setToPay();

    const result = await SwalWithReact.fire({
        title: t(`mantle.update_level_modal.upgrade_level`),
        html: (
            <UpgradeMantleBody
                onChangeSliderValue={(val: number) => {
                    newLevel = val;
                    setToPay();
                }}
                userAddress={userAddress}
                artefactId={artefactId}
                currentLevel={currentLevel}
                alreadyInvested={alreadyInvested}
                t={t}
            />
        ),
        showCloseButton: true,
        confirmButtonText: t(`mantle.update_level_modal.upgrade_mantle`),
        showLoaderOnConfirm: true,
        customClass: {
            container: 'swal-modal-footer-blue-center',
            popup: 'pl-2 pr-2 pt-2 pb-4',
        },
    });

    if (!result.isConfirmed) return;
    const availableCoupons = await couponsService.fetchAvailableCoupons(userAddress);
    const discountedToPay = couponsService.calculateDiscountedPrice(toPay, availableCoupons);
    const spentCoupons = couponsService.calculateSpentCoupons(toPay, availableCoupons);

    try {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.upgradeArtefact,
            authType,
            artefactId,
            discountedToPay,
            spentCoupons,
        );
        await waitForTransaction();
        showSuccessMessage(t, 'artefacts.mantle_upgraded');
    } catch (e) {
        if (e instanceof Error) {
            showErrorMessage(t, e.message.toString(), e);
        } else {
            showErrorMessage(t, 'An unknown error occurred', e);
        }
    }
};

export default fireUpgradeMantleModal;
