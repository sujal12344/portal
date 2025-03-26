import { FC, useCallback, useState, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import st from './DucksContent.module.scss';
import { AnimalType } from '$shared/types/animals';
import AnimalSearch from './AnimalSearch';

const DucksContent: FC = () => {
    const { t } = useTranslation();
    const [selectedAnimal, setSelectedAnimal] = useState(AnimalType.DUCKS);

    const handleAnimalChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
        setSelectedAnimal(e.target.value as AnimalType);
    }, []);

    return (
        <div className={st.container}>
            <div className={st.sticky}>
                <div className={st.dropdownWrapper}>
                    <select value={selectedAnimal} onChange={handleAnimalChange} className={st.genotypeInput}>
                        {Object.values(AnimalType).map(
                            (animal) =>
                                animal !== AnimalType.MUTANTS && (
                                    <option key={animal} value={animal}>
                                        {t(`animals.${animal.toLowerCase()}s`)}
                                    </option>
                                ),
                        )}
                    </select>
                </div>
                <AnimalSearch selectedAnimal={selectedAnimal} />
            </div>
        </div>
    );
};

export default DucksContent;
