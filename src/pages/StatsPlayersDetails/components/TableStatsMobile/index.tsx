import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Table } from 'reactstrap';

import { Player } from '$shared/types/warsStats';

import st from '../../StatsPlayersDetails.module.css';
import DropdownTd from '../DropdownTd';

interface ITablePlayers {
    playersDetails: Player[];
    className?: string;
}

const TableStatsMobile: FC<ITablePlayers> = ({ playersDetails, className }) => {
    const { t } = useTranslation();
    const getWinRate = (player: Player): number => {
        const wins = player.wins;
        const loses = player.loses;
        return (wins / (wins + loses)) * 100;
    };
    const getFistPart = (value: string | undefined, max = 5): string => {
        if (!value) return '';
        if (value.length < max) return value;
        const splitedValue = value.substring(0, max);
        return `${splitedValue}...`;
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
                                <td>
                                    <DropdownTd title={getFistPart(player.address)} value={player.address} />
                                </td>
                                <td>
                                    <DropdownTd title={getFistPart(player.farm, 2)} value={player.farm || ''} />
                                </td>
                                <td>
                                    <DropdownTd
                                        title={getFistPart(`${player.calculatedReward}`)}
                                        value={`${player.calculatedReward}`}
                                    />
                                </td>
                                <td>
                                    <DropdownTd
                                        title={getFistPart(`${getWinRate(player)}`)}
                                        value={`${getWinRate(player)}`}
                                    />
                                </td>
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

export default TableStatsMobile;
