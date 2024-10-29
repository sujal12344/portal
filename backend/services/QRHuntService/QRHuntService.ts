import { QR_HUNT_ERROR_CODE, QR_HUNT_EVENT, QR_HUNT_WIN_TYPE } from '$shared/enums';
import { log } from '$shared/services/log';
import type { QRHuntParticipant } from '$shared/types';
import { camelCase, getRandomInt } from '$shared/utils';

import qrHuntDeviceModel from '../../models/mongo/qr-hunt-devices';
import qrHuntParticipantModel, { QrHuntParticipant } from '../../models/mongo/qr-hunt-participants';
import TwilioService from '../TwilioService';
import QrHuntError from './QrHuntError';

import transactionService from '../TransactionService';
import { issueJackpot, startDuckHatchingForAddress } from '../dapps/IncubatorDApp';
import consensusCodes from './consensusCodes.json';
import nftNycCodes from './nftNycCodes.json';
import permissionlessCodes from './permissionlessCodes.json';

class QRHuntService {
    static CODES = {
        [QR_HUNT_EVENT.PERMISSIONLESS]: permissionlessCodes,
        [QR_HUNT_EVENT.CONSENSUS]: consensusCodes,
        [QR_HUNT_EVENT.NFT_NYC]: nftNycCodes,
    };

    static PRIZE_DISTRIBUTION = {
        [QR_HUNT_EVENT.PERMISSIONLESS]: {
            WWWWTECH: 1,
            WWDUKSBY: 1,
            WWFIRGRL: 1,
            WWWDHEAT: 1,
            WWWWVIBE: 1,
            FERTILE: 100,
            STERILE: 395,
        },
        [QR_HUNT_EVENT.CONSENSUS]: {
            WWGSIRER: 1,
            WWYAKVNK: 1,
            WWWWZHAO: 1,
            WWNAILWA: 1,
            WWBUTERN: 1,
        },
        [QR_HUNT_EVENT.NFT_NYC]: {},
    };

    static PRIZE_CHANCE = {
        [QR_HUNT_EVENT.PERMISSIONLESS]: 500,
        [QR_HUNT_EVENT.CONSENSUS]: 500,
        [QR_HUNT_EVENT.NFT_NYC]: 500,
    };

    private readonly eventType: QR_HUNT_EVENT;

    static addAddressToParticipant = async (address: addressId, deviceId: string): Promise<void> => {
        if (await qrHuntDeviceModel.exists({ deviceId, userAddress: address })) {
            return;
        }
        await qrHuntDeviceModel.updateOne({ deviceId }, { $set: { userAddress: address } }, { upsert: true });

        if (!(await qrHuntParticipantModel.exists({ userAddress: address }))) {
            await qrHuntParticipantModel.create({ userAddress: address });
        }
    };

    static sendVerificationCode = async (phoneNumber: string): Promise<void> => {
        try {
            await TwilioService.sendVerificationCode(phoneNumber);
        } catch (e) {
            log('(TWILIO) [ERROR] send verification code error', e);
            throw new QrHuntError(
                `Failed to send an verification sms, ${e.message}`,
                QR_HUNT_ERROR_CODE.SEND_SMS_FAILURE,
            );
        }
    };

    static updateParticipant = async ({
        address,
        phoneNumber,
    }: {
        address: addressId;
        phoneNumber: string;
    }): Promise<void> => {
        if (await qrHuntParticipantModel.exists({ phoneNumber, isVerified: true })) {
            throw new QrHuntError('This phone number has already been used', QR_HUNT_ERROR_CODE.PHONE_NUMBER_APPLIED);
        }
        try {
            await TwilioService.verifyPhoneNumber(phoneNumber);
        } catch (e) {
            log('(TWILIO) [ERROR] phone number verification error', e.message);
            throw new QrHuntError('Wrong phone number', QR_HUNT_ERROR_CODE.WRONG_PHONE_NUMBER_VERIFICATION);
        }

        await qrHuntParticipantModel.updateOne(
            { userAddress: address },
            { $set: { phoneNumber, isVerified: false } },
            { upsert: true, timestamps: true },
        );
    };

    static verifyCode = async (userAddress: addressId, verificationCode: string): Promise<boolean> => {
        const { phoneNumber } = await qrHuntParticipantModel.findOne({ userAddress }).lean();
        const { valid } = await TwilioService.checkVerificationCode(phoneNumber, verificationCode);

        return valid;
    };

    constructor(eventType: QR_HUNT_EVENT) {
        this.eventType = eventType;
    }

    private get field() {
        return camelCase(this.eventType);
    }

    private get codesField(): `${ToCamelCase<QR_HUNT_EVENT>}Codes` {
        return `${this.field}Codes`;
    }

    private get prizeField(): `${ToCamelCase<QR_HUNT_EVENT>}Prize` {
        return `${this.field}Prize`;
    }

    private get prizeTxIdField(): `${ToCamelCase<QR_HUNT_EVENT>}PrizeTx` {
        return `${this.field}PrizeTx`;
    }

    private getPrize = (participant: QrHuntParticipant): QR_HUNT_WIN_TYPE | undefined => participant?.[this.prizeField];

    private isCodeCorrect = (code: string) => QRHuntService.CODES[this.eventType].includes(code);

    private hasRedeemedByDevice = async (deviceId: string, code: string): Promise<boolean> => {
        const codes = await qrHuntDeviceModel.getRedeemedCodesByDevice(deviceId, this.eventType);

        return codes.includes(code);
    };

    private hasRedeemedByAddress = async (address: addressId, code: string): Promise<boolean> => {
        const codes = await qrHuntDeviceModel.getRedeemedCodesByAddress(address, this.eventType);

        return codes.includes(code);
    };

    private calculatePrize = async (address: addressId): Promise<QR_HUNT_WIN_TYPE> => {
        const winners = await qrHuntParticipantModel.find({ [this.prizeField]: { $exists: true } }).lean();
        const { [this.codesField]: codes = [] } = await qrHuntDeviceModel.findOne({ userAddress: address }).lean();
        const playerMultiplier = Math.round(
            (codes.length * QRHuntService.PRIZE_CHANCE[this.eventType]) / QRHuntService.CODES[this.eventType].length,
        );

        const availablePrizesLimit: Record<string, number> = winners.reduce(
            (res, { [this.prizeField]: prize }) =>
                prize === QR_HUNT_WIN_TYPE.NONE
                    ? res
                    : {
                          ...res,
                          [prize]: res[prize] - 1,
                      },
            QRHuntService.PRIZE_DISTRIBUTION[this.eventType],
        );

        const multipliedPrizesLimit = Object.entries(availablePrizesLimit).reduce(
            (res, [prize, limit]: [QR_HUNT_WIN_TYPE, number]) => ({
                ...res,
                [prize]: limit * playerMultiplier,
            }),
            {},
        );

        const prizePool: QR_HUNT_WIN_TYPE[] = Object.keys(multipliedPrizesLimit).flatMap((prize) =>
            Array(multipliedPrizesLimit[prize]).fill(prize),
        );

        const randomPrizeIndex = getRandomInt(0, QRHuntService.PRIZE_CHANCE[this.eventType] - 1);

        return prizePool[randomPrizeIndex] ?? QR_HUNT_WIN_TYPE.NONE;
    };

    private distributePrize = async (prize: QR_HUNT_WIN_TYPE, address: addressId) => {
        if (prize === QR_HUNT_WIN_TYPE.FERTILE) {
            const { id } = await transactionService.invokeScript(startDuckHatchingForAddress, address);

            return { txId: id, needProcessing: false };
        }

        if (prize === QR_HUNT_WIN_TYPE.STERILE) {
            return { txId: '', needProcessing: true };
        }

        if (prize === QR_HUNT_WIN_TYPE.NONE || !prize) {
            return { txId: '', needProcessing: false };
        }

        const { id } = await transactionService.invokeScript(issueJackpot, address, prize);

        return { txId: id, needProcessing: false };
    };

    getRedeemedAmount = async (
        filter: { address?: undefined | null; deviceId: string } | { address: addressId; deviceId?: string },
    ): Promise<number> => {
        const codes =
            'address' in filter && filter.address != null
                ? await qrHuntDeviceModel.getRedeemedCodesByAddress(filter.address, this.eventType)
                : await qrHuntDeviceModel.getRedeemedCodesByDevice(filter.deviceId, this.eventType);

        return codes.length;
    };

    getParticipant = async (address: addressId): Promise<QRHuntParticipant> => {
        const [participant, codes = []] = await Promise.all([
            qrHuntParticipantModel.findOne({ userAddress: address }).lean(),
            qrHuntDeviceModel.getRedeemedCodesByAddress(address, this.eventType),
        ]);

        return {
            isVerified: participant?.isVerified ?? false,
            prize: this.getPrize(participant),
            redeemedAmount: codes.length,
        };
    };

    redeemCode = async ({
        address,
        deviceId,
        code,
    }: {
        address?: addressId;
        deviceId: string;
        code: string;
    }): Promise<{ redeemedAmount: number }> => {
        if (!this.isCodeCorrect(code)) {
            throw new QrHuntError('Wrong code', QR_HUNT_ERROR_CODE.WRONG_CODE);
        }

        if (
            (await this.hasRedeemedByDevice(deviceId, code)) ||
            (address && (await this.hasRedeemedByAddress(address, code)))
        ) {
            throw new QrHuntError('Code have already been redeemed', QR_HUNT_ERROR_CODE.CODE_REDEEMED);
        }

        await qrHuntDeviceModel.findOneAndUpdate(
            { deviceId },
            { $addToSet: { [this.codesField]: code } },
            { new: true, upsert: true, timestamps: true },
        );

        return {
            redeemedAmount: await this.getRedeemedAmount({ address, deviceId }),
        };
    };

    claimPrize = async (address: addressId): Promise<QR_HUNT_WIN_TYPE> => {
        const prize = await this.calculatePrize(address);
        const { txId, needProcessing } = await this.distributePrize(prize, address);

        await qrHuntParticipantModel.updateOne(
            { userAddress: address },
            { $set: { isVerified: true, [this.prizeField]: prize, needProcessing, [this.prizeTxIdField]: txId } },
            { upsert: true, timestamps: true },
        );

        return prize;
    };
}

export default QRHuntService;
