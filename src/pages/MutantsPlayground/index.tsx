import { FC, useEffect, useState } from 'react';
import { getMutant } from './utils/getPlaygroundImages';
import { useNavigate } from 'react-router-dom';
import GeneControls from './components/GeneControls';
import st from './MutantPlayground.module.css';
import getRandomGenes from './utils/getRandomGenes';

const MutantPlayground: FC = () => {
    const [gene, setGene] = useState<string>(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('gene') || getRandomGenes();
    });
    const navigate = useNavigate();
    const [selectedCosmetics, setSelectedCosmetics] = useState<string[]>([]);
    const mutantImage = getMutant(gene, selectedCosmetics);
    const hasMutantImage = mutantImage !== undefined;

    useEffect(() => {
        if (gene) {
            navigate(`?gene=${gene}`);
        }
    }, [gene, navigate]);

    return (
        <div className={st.container}>
            <div className={st.imageWrapper}>
                <div className={st.mutantContainer}>
                    {hasMutantImage ? (
                        <img className={st.mutantImage} src={mutantImage} alt="mutant" />
                    ) : (
                        <div className={st.mutantImage}></div>
                    )}
                </div>
                <div className={st.backgroundBlur}></div>
            </div>
            <div className={st.geneControls}>
                <GeneControls
                    gene={gene || ''}
                    setGene={setGene}
                    cosmetics={{ selectedCosmetics, setSelectedCosmetics }}
                />
            </div>
        </div>
    );
};

export default MutantPlayground;
