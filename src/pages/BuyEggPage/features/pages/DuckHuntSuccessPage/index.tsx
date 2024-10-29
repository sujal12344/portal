import { Trans } from 'react-i18next';
import { useHistory } from 'react-router';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';

import Page from '../../components/Page';
import { useBuyWithCrypto } from '../../context';
import duckImg from './assets/duck.svg';
import st from './DuckHuntSuccessPage.module.scss';

const DuckHuntSuccessPage = (): JSX.Element => {
    const history = useHistory();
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
            <Button
                fluid
                className={st.link}
                size="biggest"
                type="icon-rounded"
                color="pink"
                startIcon={<img src={duckImg} alt="" className={st.icon} />}
                onClick={history.goBack}
            >
                Buy a duck
            </Button>
        </Page>
    );
};

export default DuckHuntSuccessPage;
