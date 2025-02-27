import PubSub from '$shared/structures/PubSub';
import type { HuntObjects } from '$shared/types';
import { attempt, parseJSON, stringifyJSON } from '$shared/utils';

import { getDeviceId } from '$/browser/localStorage';
import { HUNT_WEB_SOCKET_URL } from '$/constants';
import type { LongLat } from '$/types';

class HuntWebSocketService extends PubSub<HuntObjects> {
    private instance: WebSocket | null = null;

    private parseMessage = ({ data }: MessageEvent) => parseJSON<HuntObjects>(data);

    isConnecting = (): boolean => this.instance?.readyState === WebSocket.CONNECTING;

    isClosed = (): boolean => this.instance?.readyState !== WebSocket.OPEN;

    async open(): Promise<WebSocket> {
        return new Promise((resolve) => {
            this.instance = new WebSocket(`${HUNT_WEB_SOCKET_URL}/live`);
            this.instance.onmessage = (event) => {
                const { ducks, eggs, isBlocked } = this.parseMessage(event);
                this.handleMessage({ ducks, eggs, isBlocked });
            };
            this.instance.onopen = function () {
                this.onopen = null;
                resolve(this);
            };
        });
    }

    close = (): void => {
        this.instance?.close(1000, 'Thanks for all the fish!');
    };

    async reopen(): Promise<WebSocket> {
        this.close();
        return this.open();
    }

    sendLocation = async ({
        location: { lng, lat },
        signature,
        address,
    }: {
        location: LongLat;
        signature?: string;
        address?: string;
    }): Promise<void> => {
        if (this.isConnecting()) {
            await attempt(async () => true, {
                maxAttempts: 5,
                interAttemptsSleepTime: 500,
                isResultSatisfies: () => !this.isClosed(),
            });
        }
        if (this.isClosed()) {
            await this.reopen();
        }
        this.instance?.send(
            stringifyJSON({
                type: 'location',
                data: {
                    deviceId: getDeviceId(),
                    address: address || 'unknown',
                    signature: signature || 'unknown',
                    location: {
                        type: 'Point',
                        coordinates: [lng, lat],
                    },
                },
            }),
        );
    };
}

export default HuntWebSocketService;
