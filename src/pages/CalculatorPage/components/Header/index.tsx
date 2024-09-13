import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

import { singularize } from '$shared/utils';
import { AnimalType } from '$shared/types/animals';

import { breedingContext } from '../../context';
import styles from './styles.module.scss';

const Header = (): JSX.Element => {
    const { animal, setAnimal, setIsRotated, isRotated } = useContext(breedingContext);
    const { t } = useTranslation();

    const buttonsTitle = [
        t('breeding_calculator.ducks'),
        t('breeding_calculator.turtles'),
        t('breeding_calculator.mutants'),
        t('breeding_calculator.canines'),
        t('breeding_calculator.felines'),
    ];

    const handleChangeCalculator = (animal: AnimalType) => {
        setIsRotated(animal);
        setTimeout(() => setAnimal(animal), 700);
    };
    return (
        <section className={styles.headerContainer}>
            <p>{t(`breeding_calculator.${singularize(animal.toLowerCase())}_description`)}</p>
            <div className={styles.buttonsContainer}>
                {Object.values(AnimalType).map((AnimalType, ind) => (
                    <button
                        key={AnimalType}
                        type="button"
                        className={`${isRotated === AnimalType ? styles.activeButton : ''}`}
                        onClick={() => handleChangeCalculator(AnimalType as AnimalType)}
                    >
                        {buttonsTitle[ind]}
                    </button>
                ))}
            </div>
        </section>
    );
};
export default Header;
