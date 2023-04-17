import axios, { AxiosError } from 'axios';

import type { QRHuntParticipant } from '$shared/types';
import { QR_HUNT_ERROR_CODE, QR_HUNT_EVENT, QR_HUNT_WIN_TYPE } from '$shared/enums';

import { API_URL } from '$/constants';
import getDeviceId from '$/browser/localStorage/deviceId';
import { axiosErrorHandler } from '$/utils/axios';

class QrHuntService {
    private readonly eventType: QR_HUNT_EVENT;

    constructor(eventType: QR_HUNT_EVENT) {
        this.eventType = eventType;
    }

    private static BASE_PATH = {
        [QR_HUNT_EVENT.PERMISSIONLESS]: `${API_URL}/v1/permissionless`,
        [QR_HUNT_EVENT.CONSENSUS]: `${API_URL}/v1/event/consensus`,
        [QR_HUNT_EVENT.NFT_NYC]: `${API_URL}/v1/event/nft-nyc`,
    };

    private get baseUrl() {
        return QrHuntService.BASE_PATH[this.eventType];
    }

    fetchParticipantInfo = async (
        address?: addressId | undefined | null,
    ): Promise<QRHuntParticipant & { error?: any }> => {
        const deviceId = getDeviceId();

        try {
            if (address) {
                const { data } = await axios.get<QRHuntParticipant>(`${this.baseUrl}/participants/${address}`, {
                    headers: { 'Device-Id': deviceId },
                });

                return data;
            }
            const { data } = await axios.get<{ redeemedAmount: number }>(`${this.baseUrl}/devices/${deviceId}`);

            return data;
        } catch (e) {
            return (
                axiosErrorHandler(
                    e,
                    ({ response }: AxiosError<{ error: { message: string; code: QR_HUNT_ERROR_CODE } }>) => ({
                        redeemedAmount: 0,
                        error: response?.data?.error,
                    }),
                ) ?? { redeemedAmount: 0 }
            );
        }
    };

    savePhoneNumber = async (
        address: addressId,
        phoneNumber: string,
    ): Promise<{ redeemedAmount: number; error?: any }> => {
        const deviceId = getDeviceId();

        try {
            const { data } = await axios.patch<{ redeemedAmount: number }>(`${this.baseUrl}/participants/${address}`, {
                phoneNumber,
                deviceId,
            });

            return data;
        } catch (e) {
            return (
                axiosErrorHandler(
                    e,
                    ({ response }: AxiosError<{ error: { message: string; code: QR_HUNT_ERROR_CODE } }>) => ({
                        redeemedAmount: 0,
                        error: response?.data?.error,
                    }),
                ) ?? { redeemedAmount: 0 }
            );
        }
    };

    verifyCode = async (
        userAddress: addressId,
        phoneNumber: string,
        code: string,
    ): Promise<{ prize: QR_HUNT_WIN_TYPE; error?: { message: string; code: QR_HUNT_ERROR_CODE } }> => {
        const deviceId = getDeviceId();

        try {
            const { data } = await axios.post<{ prize: QR_HUNT_WIN_TYPE }>(
                `${this.baseUrl}/participants/${userAddress}/verifications`,
                {
                    phoneNumber,
                    deviceId,
                    code,
                },
            );

            return data;
        } catch (e) {
            return (
                axiosErrorHandler(
                    e,
                    ({ response }: AxiosError<{ error: { message: string; code: QR_HUNT_ERROR_CODE } }>) => ({
                        prize: QR_HUNT_WIN_TYPE.NONE,
                        error: response?.data?.error,
                    }),
                ) ?? { prize: QR_HUNT_WIN_TYPE.NONE }
            );
        }
    };

    redeemCode = async (
        code: string,
        address?: addressId | undefined | null,
    ): Promise<{ redeemedAmount: number; error?: any }> => {
        const deviceId = getDeviceId();

        try {
            const { data } = await axios.post<{ redeemedAmount: number }>(`${this.baseUrl}/codes/${code}`, {
                address,
                deviceId,
            });

            return data;
        } catch (e) {
            return (
                axiosErrorHandler(
                    e,
                    ({ response }: AxiosError<{ error: { message: string; code: QR_HUNT_ERROR_CODE } }>) => ({
                        redeemedAmount: 0,
                        error: response?.data?.error,
                    }),
                ) ?? { redeemedAmount: 0 }
            );
        }
    };

    redeemPrize = async (address: addressId): Promise<QRHuntParticipant & { error?: any }> => {
        try {
            const { data } = await axios.post<QRHuntParticipant>(`${this.baseUrl}/participants/${address}/prizes`);

            return data;
        } catch (e) {
            return (
                axiosErrorHandler(
                    e,
                    ({ response }: AxiosError<{ error: { message: string; code: QR_HUNT_ERROR_CODE } }>) => ({
                        redeemedAmount: 0,
                        error: response?.data?.error,
                    }),
                ) ?? { redeemedAmount: 0 }
            );
        }
    };
}

export default QrHuntService;
