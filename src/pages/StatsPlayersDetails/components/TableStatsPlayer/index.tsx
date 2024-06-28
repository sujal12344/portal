import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Table } from 'reactstrap';

import { Player } from '$shared/types/warsStats';

import st from '../../StatsPlayersDetails.module.css';

interface ITablePlayers {
    playersDetails: Player[];
    className?: string;
}

const TableStatsPlayer: FC<ITablePlayers> = ({ playersDetails, className }) => {
    const { t } = useTranslation();
    const getWinRate = (player: Player): number => {
        const wins = player.wins;
        const loses = player.loses;
        return (wins / (wins + loses)) * 100;
    };
    return (
        <div className={className || ''}>
            <Table bordered hover variant="dark">
                <thead>
                    <tr>
                        <th>{t('statistics.wars.players.position')}</th>
                        <th>{t('statistics.wars.players.address')}</th>
                        <th>{t('statistics.wars.players.farm')}</th>
                        <th>{t('statistics.wars.players.calculated_reward')}</th>
                        <th>{t('statistics.wars.players.win_rate')}</th>
                        <th>{t('statistics.wars.players.wins')}</th>
                        <th>{t('statistics.wars.players.loses')}</th>
                    </tr>
                </thead>
                <tbody>
                    {playersDetails && playersDetails.length > 0 ? (
                        playersDetails.map((player, i) => (
                            <tr key={player.address}>
                                <td>{i + 1}</td>
                                <td>{player.address}</td>
                                <td>{player.farm}</td>
                                <td>{player.calculatedReward}</td>
                                <td>{getWinRate(player)}</td>
                                <td>{player.wins}</td>
                                <td>{player.loses}</td>
                            </tr>
                        ))
                    ) : (
                        <tr className={st.noData}>
                            <td colSpan={7}>{t('statistics.wars.details.no_data_available')}</td>
                        </tr>
                    )}
                </tbody>
            </Table>
        </div>
    );
};

export default TableStatsPlayer;
