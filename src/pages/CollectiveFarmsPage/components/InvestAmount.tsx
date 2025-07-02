import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'reactstrap';

interface IProps {
    errorInAmount: string;
}

const InvestAmount: FC<IProps> = ({ errorInAmount }) => {
    const { t } = useTranslation('CollectiveFarmsPage');
    return (
        <div>
            <label htmlFor="#investment-amount" className="mb-2">
                {t(`invest_modal_text`)}
            </label>
            {errorInAmount && <Alert>{errorInAmount}</Alert>}
        </div>
    );
};

export default InvestAmount;
