import { configService } from '../../../cache-common/ConfigService';

import type { ContractIntegerData, External, Internal, Paged, Pagination, Sort } from '../types';
import ducklingsRepository from '../repository/ducklings-repository';
import ducksRepository from '../repository/ducks-repository';
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';
import { convertProps } from '../converters/ducklings';
import keysService from './keys-service';

const BABY_DUCKS_DAPP_ADDRESS = configService.getValue('BABY_DUCKS_DAPP_ADDRESS');

export const getDuckling = async (assetIdsOrTxsIds: string): Promise<External.DucklingEntity> => {
    const [[duckling], adultDucklings] = await Promise.all([
        ducklingsRepository.getDucklings([assetIdsOrTxsIds], { includeGrown: true }),
        keysService.getByKey<ContractIntegerData>(BABY_DUCKS_DAPP_ADDRESS, 'adult_ducklings'),
    ]);
    const { value: adultDucklingsCount = 0 } = adultDucklings ?? {};

    if (!duckling) {
        throw new NotFoundException(`Cannot find duckling with id ${assetIdsOrTxsIds}`);
    }

    const [grownIntoDuckProps] =
        (duckling as unknown as Internal.DucklingEntity).grownByTx != null
            ? await ducksRepository.getDucksProps({ grownFrom: [assetIdsOrTxsIds], includeExtinct: true })
            : [];

    return convertProps({ adultDucklingsCount, grownIntoDuckProps })(duckling as unknown as Internal.DucklingEntity);
};

//TODO CONVERT THIS STILL BUT FOR SOME REASON DATA IS 0 WHEN USING PAGINATENEW
export const getUsersDucklings = async (
    addressId: string,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<External.DucklingEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducklings, totalSize, adultDucklings] = await Promise.all([
        ducklingsRepository.getUsersDucklings(addressId, sort, { page, size }),
        ducklingsRepository.getUsersDucklingsTotalSize(addressId),
        keysService.getByKey<ContractIntegerData>(BABY_DUCKS_DAPP_ADDRESS, 'adult_ducklings'),
    ]);
    const { value: adultDucklingsCount = 0 } = adultDucklings ?? {};

    return {
        data: ducklings.map(convertProps({ adultDucklingsCount })),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getDucklingsProps = async (assetIds: string[], sort?: Sort) => {
    const [ducklings, adultDucklings] = await Promise.all([
        ducklingsRepository.getDucklingsProps(assetIds, sort),
        keysService.getByKey<ContractIntegerData>(BABY_DUCKS_DAPP_ADDRESS, 'adult_ducklings'),
    ]);
    const { value: adultDucklingsCount = 0 } = adultDucklings ?? {};

    return ducklings.map(convertProps({ adultDucklingsCount }));
};

export const getFaultyDucklings = async () => {
    const [faultyDucklings] = await Promise.all([ducklingsRepository.getFaultyDucklings()]);
    return faultyDucklings;
};
