import { FC } from 'react';
import { Trans } from 'react-i18next';

import { GameplayPlayer } from '$shared/types';

interface BuffsProps {
    title: String;
    player: GameplayPlayer;
}

const Buffs: FC<BuffsProps> = ({ player, title }) => {
    return (
        <div>
            <h1>
                <Trans i18nKey={`${title}`} />
            </h1>
            <ul>
                <li>BonusShields: {player?.bonusShield}</li>
                <li>Bonus Heal Per Round: {player?.healPerRound}</li>
                <li>Frozen: {player?.turnsFrozen}</li>
                <li>BonusDamage: {player?.bonusDamage}</li>
                <li>DamagePrevention: {player?.damagePrevention}</li>
                <li>BonusHeal: {player?.bonusHeal}</li>
            </ul>
        </div>
    );
};

export default Buffs;
