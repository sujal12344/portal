import cn from 'classnames';
import { FC, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import { DUCK_COLORS } from '$shared/constants';

import imgPerch from '$/assets/svg/perch.svg';
import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import { usePerchPrice } from '$/hooks/items/UsePerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import SelectedButton from '../SelectedButton/SelectedButton';
import st from './perchList.module.scss';

const PerchList: FC = () => {
    const authType = useSelector(authTypeSelector);
    const [selectedValue, setSelectedValue] = useState('');
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
    };
    const { data: perchPriceInfo } = usePerchPrice();
    const availablePerch = ['B', 'R', 'Y', 'G'];

    const handleBuy = useEffectiveCallback(async () => {
        if (perchPriceInfo?.perchPriceForUser == null) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyPerch,
                authType,
                selectedValue,
                perchPriceInfo.perchPriceForUser as integer,
                extraFee,
            );

            await waitForTransaction();

            showSuccessMessage(t, 'farming_tab.stakeItem_bought', {
                stakeItem: t('stake_items.perch', { ns: 'translations' }).toLowerCase(),
            });
        } catch (err) {
            showError(err, t);
        }
    });

    const mappedPerchItems = () =>
        availablePerch.map((index) => {
            const perchColor = `#${DUCK_COLORS[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: perchColor }}>
                            <img src={imgPerch} alt="Perch" />
                        </div>
                    </SelectedButton>
                </div>
            );
        });

    return (
        <ContentBlock className={st.perches}>
            <Title as="p" size="h2" className={cn(st.perchTitle)}>
                <Trans i18nKey="farming_tab.perch.with_perch_select" ns="AnimalPage" />
            </Title>
            <div className={st.listPerches}>{mappedPerchItems()}</div>
            <Button onClick={handleBuy}>
                <Trans i18nKey="artefact.buy_perch" />
            </Button>
        </ContentBlock>
    );
};

export default PerchList;
