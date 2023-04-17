import React, { createRef, FC } from 'react';

import useOnEnter from '$/hooks/useOnEnter';

const SpencerXDescription: FC = () => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.6);

    return (
        <div
            className={`container jackpot-description ${isVisible ? 'jackpot-description_entered' : ''}`}
            ref={containerRef}
        >
            <div className="jackpot-description__red">
                SpencerX introduces a series of personalized NFT ducks with 100% rarity
            </div>
            <img className="jackpot-description__divider" alt="divider" src="/img/spencerx/divider.svg" />
            <div className="jackpot-description__regular">
                These unique non-breedable ducks will farm $EGG tokens at maximum speed inside the Waves Ducks
                Play-to-Earn Game
            </div>
        </div>
    );
};

export default SpencerXDescription;
