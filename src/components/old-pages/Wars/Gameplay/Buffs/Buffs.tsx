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
                {player?.bonusShield && <li>BonusShields: {player?.bonusShield}</li>}
                {player?.healPerRound && <li>Bonus Heal Per Round: {player?.healPerRound}</li>}
                {player?.turnsFrozen && <li>Frozen: {player?.turnsFrozen}</li>}
                {player?.bonusDamage && <li>BonusDamage: {player?.bonusDamage}</li>}
                {player?.damagePrevention && <li>DamagePrevention: {player?.damagePrevention}</li>}
                {player?.bonusHeal && <li>BonusHeal: {player?.bonusHeal}</li>}
            </ul>
        </div>
    );
};

export default Buffs;
