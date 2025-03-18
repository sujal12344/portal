import { Trans } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';

import Page from '../../components/Page';
import { useBuyWithCrypto } from '../../context';
import duckImg from './assets/duck.svg';
import st from './DuckHuntSuccessPage.module.scss';

const DuckHuntSuccessPage = (): JSX.Element => {
    const navigate = useNavigate();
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
                onClick={() => navigate(-1)}
            >
                Buy a duck
            </Button>
        </Page>
    );
};

export default DuckHuntSuccessPage;
