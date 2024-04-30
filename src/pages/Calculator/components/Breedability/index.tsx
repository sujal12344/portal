import ChanceGetDuck from '$/components/ChanceGetDuck';
import useChanceToGetDuck from '$/hooks/duck/useChanceToGetDuck';

import styles from './styles.module.scss';

const Breedability = ({ genotypes }: { genotypes: string[] }) => {
    const { data: possibleDucks = [] } = useChanceToGetDuck(genotypes[0], genotypes[1]);

    return (
        <div className={styles.breedabilityContaianer}>
            <ChanceGetDuck data={possibleDucks} />
        </div>
    );
};

export default Breedability;
