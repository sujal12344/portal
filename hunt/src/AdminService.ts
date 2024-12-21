import apiService from './ApiService';
import {
    CheatReasonsEnum,
    EHuntEggRewardStatus,
    ICheat,
    IDateParams,
    IDeletedEgg,
    IGetOpenedEggsProps,
    IGoldenEgg,
    RewardTypesEnum,
} from './config/types';
import { paymentsService } from './payments/PaymentsService';
import cheatsRepository from './repository/cheats';
import goldenEggRepository from './repository/golden-eggs';
import huntAdminRepository from './repository/hunt-admin';
import huntEggRewardsRepository from './repository/hunt-egg-rewards';
import referralRepository from './repository/referral';
import { RequestException } from './structures/exceptions';
import { KnownAddress } from './types';
import { batchEntries, log } from './utils';
import { PayDailySubmittedRewards } from './worker/paySubmittedRewards/PaySubmittedRewardsWorkerQueue';
import { groupByReceiverAddress } from './worker/paySubmittedRewards/utils';

const BATCH_SIZE = 100;

class AdminService {
    protected convertEggForAdmin(egg: IGoldenEgg | IDeletedEgg) {
        const {
            eggId,
            own,
            reward,
            location,
            openedAt,
            createdByDuckId,
            validTill,
            openedEggLocation,
            openedUserLocation,
            imageHasNoSalt,
            createdAt,
            openedByUserAddress,
            ropeUsed,
            blockedAt,
            marketing,
        } = egg;

        return {
            own,
            eggId,
            eggUrl: `/api/hunt/v1/shot/${eggId}`,
            reward,
            location: openedEggLocation ?? location,
            userLocation: openedUserLocation,
            openedAt,
            createdByDuckId,
            imageHasNoSalt,
            validTill,
            reason: 'reason' in egg ? egg.reason : null,
            createdAt,
            openedByUserAddress,
            ropeUsed,
            blockedAt,
            marketing,
        };
    }

    async blockUser(cheat: ICheat, reason: CheatReasonsEnum, date: string) {
        const res = await cheatsRepository.createFromLocation(
            {
                address: cheat.userAddress,
                deviceId: cheat.deviceId,
                ...cheat.meta,
            },
            reason,
        );
        await huntEggRewardsRepository.pushCheatToEggReward(date, String(res?._id));
    }

    async unblockUser(address: string, date: string): Promise<void> {
        const cheatIds = await huntEggRewardsRepository.getCheatIdsByDate({ address, date });

        if (!cheatIds.length) {
            return;
        }

        await cheatsRepository.deleteManyByIds(cheatIds);
        await huntEggRewardsRepository.pullAllCheatByDate({ cheatIds, date });
    }

    async submitReward(address: string, date: string) {
        await huntEggRewardsRepository.upsert({ address, date });

        const huntEggReward = await huntEggRewardsRepository.getEggReward(date);
        if (huntEggReward?.cheats?.length) {
            await goldenEggRepository.setBlockedEggs(
                (huntEggReward.cheats as unknown as ICheat[]).map((cheat) => cheat.userAddress ?? ''),
            );
            await cheatsRepository.setSubmitted(huntEggReward.cheats);
        }
    }

    async payReward(huntEggRewardId: string) {
        const huntEggReward = await huntEggRewardsRepository.findOneById(huntEggRewardId);

        if (
            !huntEggReward ||
            (huntEggReward.status !== EHuntEggRewardStatus.Submitted &&
                huntEggReward.status !== EHuntEggRewardStatus.FailedToPay)
        ) {
            throw new RequestException('Bad Request', 'Invalid reward status');
        }

        await huntEggRewardsRepository.setIsPaying(huntEggRewardId);
        await PayDailySubmittedRewards.add({
            huntEggRewardId,
        });
    }

    async getEggReward(date: string) {
        return huntEggRewardsRepository.getEggReward(date);
    }

    async getEggRewardMonthly(datePeriod: IDateParams) {
        return huntEggRewardsRepository.getEggRewardMonthly(datePeriod);
    }

    async getOpenedEggsByAddress({ userAddress, from, to }: IGetOpenedEggsProps) {
        if (!userAddress) {
            return {};
        }
        const eggs = await goldenEggRepository.getOpenedEggsByAddress({ userAddress, from, to });
        let addresses = await goldenEggRepository.getOpenedEggsAddressesByPeriod({ from, to });
        addresses = addresses.filter(({ cheats }) => !cheats[0] || cheats[0].submittedCheatsCount === 0);
        const index = addresses.findIndex((user) => user.userAddress === userAddress);

        return {
            eggs: eggs.map(this.convertEggForAdmin),
            prev: addresses[index - 1]?.userAddress,
            next: addresses[index + 1]?.userAddress,
        };
    }

    async getOpenedEggsByAddressByPeriod({ userAddress, from, to }: IGetOpenedEggsProps) {
        const [knownAddressesRecord, getAddressRecordOfKnownReferrers, openedEggsInfoByAddresses] = await Promise.all([
            this.getKnownAddressesRecord(),
            this.getAddressRecordOfKnownReferrers(),
            goldenEggRepository.getOpenedEggsByPeriod({ userAddress, from, to }),
        ]);

        const reffers = await referralRepository.getReferrers(openedEggsInfoByAddresses);
        const getReferenceReferrer = await referralRepository.getReferrers(
            reffers.map((ref) => ({ userAddress: ref.referrer })),
        );

        return openedEggsInfoByAddresses.map((info) => {
            const { name, nickname, trustworthy } = knownAddressesRecord[info.userAddress] ?? {};
            const referrer = reffers.find((ref) => ref.address === info.userAddress)?.referrer;
            const levelOneReference = getReferenceReferrer.find((ref) => ref.address === referrer)?.referrer;
            const { trustworthy: referrerTrustworthy } = getAddressRecordOfKnownReferrers[referrer] ?? {};

            return {
                ...info,
                name,
                nickname,
                trustworthy,
                referrer,
                referrerTrustworthy,
                levelOneReference,
            };
        });
    }

    async getOpenedEggsCalendar({ from, to }: IDateParams) {
        return goldenEggRepository.getOpenedEggsCalendar({ from, to });
    }

    async getDeletedEggsByAddress(userAddress: string) {
        const eggs = await goldenEggRepository.getDeletedEggsByAddress(userAddress);

        return eggs.map(this.convertEggForAdmin);
    }

    async getOpenedEggsByDevice(deviceId: string) {
        const eggs = await goldenEggRepository.getOpenedEggsByDevice(deviceId);

        return eggs.map(this.convertEggForAdmin);
    }

    async getDeletedEggsByDevice(deviceId: string) {
        const eggs = await goldenEggRepository.getDeletedEggsByDevice(deviceId);

        return eggs.map(this.convertEggForAdmin);
    }

    async isAdmin(address: string): Promise<boolean> {
        return huntAdminRepository.isAdmin(address);
    }

    async getUserInfo(address: string) {
        const [{ count = 0, reward = 0 } = {}] = await goldenEggRepository.getUserPaidRewards({
            userAddress: address,
        });
        const eggsCount = await goldenEggRepository.getOpenedEggsByAddressCount({ userAddress: address });
        return {
            eggs: eggsCount,
            isSubmittedCheater: await cheatsRepository.getSubmittedCheatByAddress(address),
            cheats: await cheatsRepository.findByAddressCount(address),
            notPaidEggs: eggsCount - count,
            paidEggs: count,
            paidReward: reward,
            eggsCalendar: await goldenEggRepository.getAddressOpenedEggsCalendar(address),
        };
    }

    async removeSubmittedCheat(address: string): Promise<void> {
        await goldenEggRepository.unblockUserEggs(address);
        await cheatsRepository.removeSubmittedCheats(address);
    }

    async payAllUsersRewards() {
        const eggs = await goldenEggRepository.getAllOpenedForPayment();
        const eggIds: string[] = [];

        const groupedByUserAddress = groupByReceiverAddress(eggs);

        const submittedCheats = await cheatsRepository.findSubmittedByAddresses(Object.keys(groupedByUserAddress));

        // Filter cheaters addresses
        submittedCheats.forEach(({ userAddress }) => {
            if (userAddress) {
                delete groupedByUserAddress[userAddress];
            }
        });

        const rentalDucksRewards = [];

        const payments = Object.entries(groupedByUserAddress).map(([address, eggs]) => {
            const amount = eggs.reduce((acc, egg) => {
                if (egg.reward.type !== RewardTypesEnum.SPICE) {
                    return acc;
                }

                if (egg.reward.duckOwnerRewardAmount && egg.reward.duckOwner) {
                    rentalDucksRewards.push({
                        address: egg.reward.duckOwner,
                        amount: egg.reward.duckOwnerRewardAmount,
                    });
                }
                //eslint-disable-next-line @typescript-eslint/no-explicit-any
                eggIds.push((egg as any)._id);
                return acc + (egg.reward?.amount ?? 0) * (egg.reward?.multiplier ?? 1);
            }, 0);

            return {
                address,
                amount,
            };
        });

        log('Rental ducks rewards', rentalDucksRewards);

        payments.concat(rentalDucksRewards);

        if (!eggIds.length) {
            log('No eggs to pay for');
            return;
        }

        log('Paid users array', payments);

        const batches = batchEntries(payments, BATCH_SIZE);

        for (let i = 0; i < batches.length; i++) {
            await paymentsService.massTransferSpices(batches[i]);
        }

        await goldenEggRepository.setPaidTrue(eggIds);

        await referralRepository.updateTheEarningsValueOfAllReferrers(eggs);
    }

    async payUserRewards(address: string) {
        const eggs = await goldenEggRepository.getOpenedByAddressForPayment(address);
        const eggIds: string[] = [];

        const groupedByUserAddress = groupByReceiverAddress(eggs);

        const submittedCheats = await cheatsRepository.findSubmittedByAddresses(Object.keys(groupedByUserAddress));

        // Filter cheaters addresses
        submittedCheats.forEach(({ userAddress }) => {
            if (userAddress) {
                delete groupedByUserAddress[userAddress];
            }
        });

        const rentalDucksRewards = [];

        const payments = Object.entries(groupedByUserAddress).map(([address, eggs]) => {
            const amount = eggs.reduce((acc, egg) => {
                if (egg.reward.type !== RewardTypesEnum.SPICE) {
                    return acc;
                }

                if (egg.reward.duckOwnerRewardAmount && egg.reward.duckOwner) {
                    rentalDucksRewards.push({
                        address: egg.reward.duckOwner,
                        amount: egg.reward.duckOwnerRewardAmount,
                    });
                }
                //eslint-disable-next-line @typescript-eslint/no-explicit-any
                eggIds.push((egg as any)._id);
                return acc + (egg.reward?.amount ?? 0) * (egg.reward?.multiplier ?? 1);
            }, 0);

            return {
                address,
                amount,
            };
        });

        log('Rental ducks rewards', rentalDucksRewards);

        payments.concat(rentalDucksRewards);

        if (!eggIds.length) {
            log('No eggs to pay for');
            return;
        }

        log('Paid users array', payments);

        const batches = batchEntries(payments, BATCH_SIZE);

        for (let i = 0; i < batches.length; i++) {
            await paymentsService.massTransferSpices(batches[i]);
        }

        await goldenEggRepository.setPaidTrue(eggIds);
    }

    async getNotPaidUsersWithDucks() {
        const [knownAddressesRecord, openedEggsInfoByAddresses] = await Promise.all([
            this.getKnownAddressesRecord(),
            goldenEggRepository.getNotPaidUsersWithDucks(),
        ]);

        return openedEggsInfoByAddresses.map((info) => {
            const { name, nickname, trustworthy } = knownAddressesRecord[info.userAddress] ?? {};

            return { ...info, name, nickname, trustworthy };
        });
    }

    async getKnownAddressesRecord(): Promise<Record<string, KnownAddress>> {
        return apiService.getKnownAddressRecord().catch((e) => {
            log('[ERROR][GET_KNOWN_ADDRESSES]', e);

            return {};
        });
    }

    async getAddressRecordOfKnownReferrers(): Promise<Record<string, KnownAddress>> {
        return apiService.getAddressRecordOfKnownReferrers().catch((e) => {
            log('[ERROR][GET_KNOWN_ADDRESSES]', e);

            return {};
        });
    }
}

const adminService = new AdminService();

export default adminService;
