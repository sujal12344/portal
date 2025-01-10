import React, { FC, useCallback, useState, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import TurtleSearch from './TurtleSearch';
import FelineSearch from './FelineSearch';
import CanineSearch from './CanineSearch';
import DuckSearch from './DuckSearch';
import st from './DucksContent.module.scss';

const DucksContent: FC = () => {
    const { t } = useTranslation();
    const [selectedAnimal, setSelectedAnimal] = useState('duck');

    const handleAnimalChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
        setSelectedAnimal(e.target.value);
    }, []);

    const renderAnimalSearch = () => {
        switch (selectedAnimal) {
            case 'turtle':
                return <TurtleSearch />;
            case 'feline':
                return <FelineSearch />;
            case 'canine':
                return <CanineSearch />;
            default:
                return <DuckSearch />;
        }
    };

    return (
        <div className={st.container}>
            <div className={st.sticky}>
                <div className={st.dropdownWrapper}>
                    <select value={selectedAnimal} onChange={handleAnimalChange} className={st.genotypeInput}>
                        <option value="duck">{t('animals.ducks')}</option>
                        <option value="turtle">{t('animals.turtles')}</option>
                        <option value="feline">{t('animals.felines')}</option>
                        <option value="canine">{t('animals.canines')}</option>
                    </select>
                </div>
                {renderAnimalSearch()}
            </div>
        </div>
    );
};

export default DucksContent;
