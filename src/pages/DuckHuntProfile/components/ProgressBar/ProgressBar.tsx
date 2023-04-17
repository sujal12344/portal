import { formatPercent } from '$/utils/formatNumber';

import classes from './ProgressBar.module.css';

interface Props {
    total?: number;
    filled?: number;
}

const ProgressBar = ({ total, filled }: Props): JSX.Element => {
    const filledPercent = total && filled ? formatPercent(filled / total) : 0;
    const style = {
        width: `${100 - filledPercent}%`,
    };

    return (
        <div className={classes.progressBarWrap}>
            <span className={classes.progressBar} style={style} />
        </div>
    );
};

export default ProgressBar;
