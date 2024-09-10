import { getAddress } from '$shared/domain/constants';

import { SEED } from '../../constants';
import AbstractDApp from './AbstractDApp';

class IncubatorDApp extends AbstractDApp {
    protected DAPP_ADDRESS = getAddress('DUCK_INCUBATOR_DAPP');

    protected SEED = SEED.INCUBATOR;

    issueJackpot = this.createInvokeScript((address: addressId, gene: string) => ({
        call: {
            function: 'issueJackpot',
            args: [
                { type: 'string', value: address },
                { type: 'string', value: 'wwhoissashaivanov' },
                { type: 'string', value: gene },
            ],
        },
        fee: 900000,
    }));

    startDuckHatchingForAddress = this.createInvokeScript(
        (address: addressId) => ({
            call: {
                function: 'startDuckHatchingForAddress',
                args: [{ type: 'string', value: address }],
            },
            fee: 900000,
        }),
        SEED.SWOP_PROMO,
    );
}

export const { issueJackpot, startDuckHatchingForAddress } = new IncubatorDApp();

export default IncubatorDApp;
