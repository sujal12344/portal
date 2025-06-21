import { metamaskService } from '$/services/api/metamask';
import { useEffect, useState } from 'react';

const useMetamask = () => {
    const [metamaskAddress, setMetamaskAddress] = useState<string>(metamaskService.getUser().address);

    useEffect(() => {
        const handleUserChange = (address: string) => {
            setMetamaskAddress(address);
        };

        metamaskService.on('addressChanged', handleUserChange);

        return () => {
            metamaskService.removeListener('addressChanged', handleUserChange);
        };
    }, []);

    return { metamaskAddress };
};

export default useMetamask;
