import { useEffect, useState } from 'react';
import { metamaskService } from '$/services/api/metamask';

export type MetamaskTokenBalance = { token: string; amount: number };
export type MetamaskBalances = Record<string, MetamaskTokenBalance>;

const toMap = (arr: MetamaskTokenBalance[] | undefined): MetamaskBalances => {
    const map: MetamaskBalances = {} as MetamaskBalances;
    if (!arr) return map;
    for (const item of arr) {
        map[item.token] = item;
    }
    return map;
};

const useMetamaskBalances = () => {
    const [balances, setBalances] = useState<MetamaskBalances>(() => toMap(metamaskService.userBalance));

    useEffect(() => {
        let mounted = true;
        let refreshInterval: NodeJS.Timeout;

        const refresh = async () => {
            try {
                const addr = metamaskService.getUser().address;
                if (!addr) return;
                await metamaskService.getUserBalance();
                if (!mounted) return;
                setBalances(toMap(metamaskService.userBalance));
            } catch {
                // ignore
            }
        };

        const handleBalanceUpdated = (newBalances: MetamaskTokenBalance[]) => {
            if (!mounted) return;
            setBalances(toMap(newBalances));
        };

        const handleAddressChanged = () => {
            refresh();
        };

        if (!metamaskService.userBalance) {
            refresh();
        }

        refreshInterval = setInterval(() => {
            refresh();
        }, 10000);

        metamaskService.on('balanceUpdated', handleBalanceUpdated);
        metamaskService.on('addressChanged', handleAddressChanged);

        return () => {
            mounted = false;
            clearInterval(refreshInterval);
            metamaskService.removeListener('balanceUpdated', handleBalanceUpdated);
            metamaskService.removeListener('addressChanged', handleAddressChanged);
        };
    }, []);

    return { balances };
};

export default useMetamaskBalances;
