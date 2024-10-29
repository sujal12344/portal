import axios, { AxiosError } from 'axios';

import { QR_HUNT_ERROR_CODE, QR_HUNT_EVENT, QR_HUNT_WIN_TYPE } from '$shared/enums';
import type { QRHuntParticipant } from '$shared/types';

import getDeviceId from '$/browser/localStorage/deviceId';
import { API_URL } from '$/constants';
import { axiosErrorHandler } from '$/utils/axios';

interface ApiError {
    message: string;
    code: QR_HUNT_ERROR_CODE;
}

interface ErrorResponse {
    redeemedAmount: number;
    error?: ApiError;
}

// Defining 'addressId' if not already defined
type addressId = string; // or whatever your actual type is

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
    ): Promise<QRHuntParticipant & { error?: ApiError }> => {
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

    savePhoneNumber = async (address: addressId, phoneNumber: string): Promise<ErrorResponse> => {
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

    redeemCode = async (code: string, address?: addressId | undefined | null): Promise<ErrorResponse> => {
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

    redeemPrize = async (address: addressId): Promise<QRHuntParticipant & { error?: ApiError }> => {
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
