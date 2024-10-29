import { Trans } from 'react-i18next';

import { CURRENT_GENESIS } from '$shared/constants';

import classes from './Probabilities.module.scss';
import Probability from './Probability';

const Probabilities = (): JSX.Element => (
    <div className={classes.genesisDuckling__probability}>
        <div className={classes.genesisDuckling__probability__title}>
            <Trans i18nKey="duckling_page.probability_title" />
        </div>
        <div className={classes.genesisDuckling__probability__icons}>
            {CURRENT_GENESIS.map((genes) => (
                <Probability key={genes} duckName={`DUCK-${genes}-GB`} />
            ))}
        </div>
    </div>
);

export default Probabilities;
