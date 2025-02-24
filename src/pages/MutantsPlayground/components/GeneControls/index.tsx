import { FC, useState } from 'react';
import { AnimalType } from '$shared/types/animals';
import st from './GeneControls.module.css';
import Button from '$/components/common/Button';
import GeneSelection from '../GeneSelection';
import getRandomGenes, { GENE_LENGTH } from '../../utils/getRandomGenes';
import ItemSelect from '../ItemSelect';
import { useTranslation } from 'react-i18next';

const GeneControls: FC<{
    gene: string;
    setGene: (gene: string) => void;
    cosmetics: { selectedCosmetics: string[]; setSelectedCosmetics: (cosmetic: string[]) => void };
}> = ({ gene, setGene, cosmetics: { selectedCosmetics, setSelectedCosmetics } }) => {
    const { t } = useTranslation();
    const animalButtons = Object.values(AnimalType).filter((item) => item !== AnimalType.MUTANTS);
    const [selectedAnimal, setSelectedAnimal] = useState<string>('DUCK');
    const [currentSelection, setCurrentSelection] = useState<string>(gene);
    const randomGene = getRandomGenes();

    const changeGene = (gene: string) => {
        setGene(gene);
        setCurrentSelection(gene);
    };

    const onButtonClick = (action: string) => {
        switch (action) {
            case 'random':
                changeGene(randomGene);
                setSelectedCosmetics([]);
                break;
            case 'clear':
                changeGene('');
                setSelectedCosmetics([]);
                break;
            case 'generate':
                changeGene(currentSelection);
                break;
        }
    };

    return (
        <div className={st.mainContainer}>
            <div className={st.title}>
                <p>{t('mutants_playground.title')}</p>
                <p className={st.description}>{t('mutants_playground.subtitle')}</p>
            </div>

            <div className={st.geneContainer}>
                <div className={st.inputSection}>
                    <p>Gene</p>
                    <input
                        type="text"
                        className={st.geneInput}
                        readOnly
                        placeholder="XXXXXXXXXXXXXXXX"
                        value={currentSelection}
                    />
                    <div className={st.buttonSection}>
                        <Button color="darkGray" onClick={() => onButtonClick('clear')}>
                            {t('mutants_playground.buttons.clear')}
                        </Button>
                        <Button color="darkGray" onClick={() => onButtonClick('random')}>
                            {t('mutants_playground.buttons.random')}
                        </Button>
                        <Button
                            disabled={currentSelection.length !== GENE_LENGTH}
                            onClick={() => onButtonClick('generate')}
                        >
                            {t('mutants_playground.buttons.generate')}
                        </Button>
                    </div>
                </div>

                <div className={st.animalTypes}>
                    {animalButtons.map((item, index) => {
                        let className = st.defaultButton;
                        className = index === 0 ? st.firstButton : className;
                        className = index === animalButtons.length - 1 ? st.lastButton : className;
                        return (
                            <Button
                                color={item === selectedAnimal ? 'default' : 'darkGray'}
                                shape="square"
                                key={item}
                                className={className}
                                onClick={() => setSelectedAnimal(item)}
                            >
                                {item}
                            </Button>
                        );
                    })}
                </div>
                <GeneSelection
                    animalType={selectedAnimal}
                    setCurrentSelection={setCurrentSelection}
                    currentSelection={currentSelection}
                />
                <ItemSelect setSelectedCosmetics={setSelectedCosmetics} selectedCosmetics={selectedCosmetics} />
            </div>
        </div>
    );
};

export default GeneControls;
