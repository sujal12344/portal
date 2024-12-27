import React, { FC, useCallback, useState, ChangeEvent } from 'react';

import TurtleSearch from './TurtleSearch';
import FelineSearch from './FelineSearch';
import CanineSearch from './CanineSearch';
import DuckSearch from './DuckSearch';
import st from './DucksContent.module.scss';

const DucksContent: FC = () => {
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
                        <option value="duck">Duck</option>
                        <option value="turtle">Turtle</option>
                        <option value="feline">Feline</option>
                        <option value="canine">Canine</option>
                    </select>
                </div>
                {renderAnimalSearch()}
            </div>
        </div>
    );
};

export default DucksContent;
