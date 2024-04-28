import { useQuery, UseQueryResult } from 'react-query';

import { showErrorMessage } from '$/services/utils';
import useAuth from '$/hooks/useAuth';
import adminService from '$/services/api/admin/AdminService';

export interface IPlayerStatsType {
    wins: number;
    loses: number;
    draws: number;
    selectedFarm: string; // Farm contract
    earned: number;
    winsFactor: number;
    calculatedReward: number;
}

export interface IPlayerType {
    address: string;
    autoSelectFarm: string;
    state: { [key: string]: IPlayerStatsType };
    isBanned: boolean;
    lastIp: string;
    linkedAccounts: {
        result: Array<{ address: string }>;
    };
}
export const bannedUsersWarsQueryKey = (): unknown[] => ['banned-users-wars'];

const useBannedUsersWars = (): UseQueryResult<IPlayerType[]> => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery(
        bannedUsersWarsQueryKey(),
        async () => {
            const { signature, timestamp } = await requireSignature();
            const auth = { signature, timestamp, publicKey };

            const result = await adminService.getBannedPlayers({ authSignature: auth });
            for (const player of result.data.bannedPlayers) {
                if (player.lastIp) {
                    const linked = await adminService.getByIp(player.lastIp, { authSignature: auth });
                    player.linkedAccounts = linked.data;
                }
            }

            return result.data.bannedPlayers;
        },
        {
            enabled: !!publicKey,
            refetchOnMount: false,
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useBannedUsersWars;
