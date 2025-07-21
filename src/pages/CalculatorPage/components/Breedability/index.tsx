import ChanceGetAnimal from '$/components/ChanceGetDuck';
import useChanceToGetAnimal from '$/hooks/animals/useChanceToGetAnimal';

import styles from './styles.module.scss';

const Breedability = ({ genotypes }: { genotypes: string[] }): JSX.Element => {
    const { data: possibleAnimals = [] } = useChanceToGetAnimal(genotypes[0], genotypes[1]);

    return (
        <div className={styles.breedabilityContaianer}>
            <ChanceGetAnimal data={possibleAnimals} />
        </div>
    );
};

export default Breedability;
