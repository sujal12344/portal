import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import { usePageTitle } from '$/components/layout/Header/hooks';

import { useBuyWithCrypto } from '../../context';
import Page from '../../components/Page';
import st from './ModalSuccessPage.module.scss';

interface Props {
    onClose: () => void;
}

const ModalSuccessPage = ({ onClose }: Props): JSX.Element => {
    const pageTitle = usePageTitle();
    const { exchangeData } = useBuyWithCrypto();
    const { eggsCount } = exchangeData;

    return (
        <Page
            title={
                <Trans
                    i18nKey="buy_egg.steps.success.title"
                    components={{ green: <Text color="green" /> }}
                    values={{ eggsCount }}
                />
            }
        >
            <Button fluid size="big" className={st.button} onClick={onClose}>
                <Trans i18nKey="buy_egg.steps.success.button" /> {pageTitle}
            </Button>
        </Page>
    );
};

export default ModalSuccessPage;
