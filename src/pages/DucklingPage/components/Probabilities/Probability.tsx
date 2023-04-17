import React, { useMemo } from 'react';

import ducksService from '$/services/api/ducks';

import classes from './Probabilities.module.scss';

interface Props {
    duckName: string;
}

const Probability = ({ duckName }: Props): JSX.Element => {
    const {
        duckDetails: { name, image },
        fullColor,
    } = useMemo(() => ducksService.getDuckParametersFromGenotype(duckName), [duckName]);

    return (
        <div className={classes.genesisDuckling__probability__icons_pair}>
            <div
                className={classes.genesisDuckling__probability__icons_pair_img}
                style={{
                    backgroundImage: `url(${image})`,
                    backgroundColor: `#${fullColor}`,
                }}
            />
            <div className={classes.genesisDuckling__probability__icons_pair_name}>{name}</div>
            <div className={classes.genesisDuckling__probability__icons_pair_desc}>25%</div>
        </div>
    );
};

export default Probability;
