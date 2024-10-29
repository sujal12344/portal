import cn from 'classnames';

import { LeaderboardRow } from '$/types/hunt';
import shortenString from '$/utils/shortenString';

import goldenEgg from '../../assets/golden-egg.png';
import st from './LeaderboardTable.module.scss';

interface Props {
    className?: string;
    data: LeaderboardRow[];
}

const CROWN = '👑';

const LeaderboardTable = ({ className, data }: Props): JSX.Element => (
    <div className={className}>
        <table className={st.table}>
            <thead>
                <tr>
                    <th className={cn(st.td, st.th)}>#</th>

                    <th className={cn(st.td, st.th)}>Players</th>

                    <th className={cn(st.td, st.th)}>Lvl</th>

                    <th className={cn(st.td, st.th)}>
                        <img className={st.egg} src={goldenEgg} alt="Egg" />
                    </th>
                </tr>
            </thead>

            <tbody>
                {data.map((row) => (
                    <tr
                        key={row.index}
                        className={cn({ [st.isHighlight]: row.isHighlight, [st.isCurrentUser]: row.isCurrentUser })}
                    >
                        <td className={cn(st.td, st.index)}>
                            {row.index} {row.isHighlight && <span className={st.crown}>{CROWN}</span>}
                        </td>

                        <td className={st.td}>{shortenString(row.address, 5)}</td>

                        <td className={st.td}>{row.level}</td>

                        <td className={st.td}>{row.eggs}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default LeaderboardTable;
