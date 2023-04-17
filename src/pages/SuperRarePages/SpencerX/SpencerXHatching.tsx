import React, { createRef, FC } from 'react';

import useOnEnter from '$/hooks/useOnEnter';

const SpencerXHatching: FC = () => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 2);

    return (
        <div
            ref={containerRef}
            className={`jackpot-hatching content-wrapper ${isVisible ? 'jackpot-hatching_entered' : ''}`}
        >
            <div className="container jackpot-hatching__block">
                <div className="jackpot-description__red jackpot-hatching__redBlock container__left">
                    <div className="jackpot-description__red">
                        Also, you have a chance to hatch these 3 rare Spencer’s NFT ducks in the game
                    </div>

                    <button
                        type="button"
                        className="btn jackpot-card__info--button jackpot-card__info--button-red button__small"
                    >
                        start hatching
                    </button>
                </div>

                <div className="jackpot-hatching">
                    <div className="jackpot-hatching__group">
                        <img
                            alt="jackpot-hatching"
                            className="jackpot-hatching__image"
                            src="/img/spencerx/Spenser_X_copy_25.png"
                            style={{ backgroundColor: `rgba(249, 201, 22, 0.5)` }}
                        />
                        <div className="jackpot-hatching__group-tag">Rare</div>
                    </div>
                    <div className="jackpot-hatching__group">
                        <img
                            alt="jackpot-hatching"
                            className="jackpot-hatching__image"
                            src="/img/spencerx/Spenser_X_copy_24.png"
                            style={{ backgroundColor: `rgba(197, 255, 72, 0.5)` }}
                        />
                        <div className="jackpot-hatching__group-tag">Rare</div>
                    </div>
                    <div className="jackpot-hatching__group">
                        <img
                            alt="jackpot-hatching"
                            className="jackpot-hatching__image"
                            src="/img/spencerx/Spenser_X_copy_23_1.png"
                            style={{ backgroundColor: `rgba(243, 107, 32, 0.5)` }}
                        />
                        <div className="jackpot-hatching__group-tag">Rare</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpencerXHatching;
