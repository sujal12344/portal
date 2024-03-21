import { FC } from 'react';
import { Trans } from 'react-i18next';

import { GameplayPlayer } from '$shared/types';

interface BuffsProps {
    title: string;
    player: GameplayPlayer;
}

const Buffs: FC<BuffsProps> = ({ player, title }) => (
    <div>
        <h1>
            <Trans i18nKey={`${title}`} />
        </h1>
        <ul>
            {player?.bonusShield > 0 && <li>BonusShields: {player?.bonusShield}</li>}
            {player?.healPerRound > 0 && <li>Bonus Heal Per Round: {player?.healPerRound}</li>}
            {player?.turnsFrozen > 0 && <li>Frozen: {player?.turnsFrozen}</li>}
            {player?.bonusDamage > 0 && <li>BonusDamage: {player?.bonusDamage}</li>}
            {player?.damagePrevention > 0 && <li>DamagePrevention: {player?.damagePrevention}</li>}
            {player?.bonusHeal > 0 && <li>BonusHeal: {player?.bonusHeal}</li>}
            {player?.ultimateFocus.limitRounds > 0 && <li>Bonus Ultimate Focus: {player?.ultimateFocus.value}%</li>}
            {player?.reduceEffect.limitRounds > 0 && <li>ReduceEffect: {player?.reduceEffect.limitRounds}</li>}
            {player?.enchantedProtection && <li>Enchanted Protection: -30% damage</li>}
            {player?.poison.rounds > 0 && (
                <li>
                    Poison: {player?.poison.rounds} Damage: {player.poison.damage}
                </li>
            )}
        </ul>
    </div>
);

export default Buffs;
