export enum DepositTypeEnum {
    BTC = 'BTC',
    ETH = 'ETH',
    WAVES = 'WAVES',
    Waves = 'Waves',
    USDT = 'USDT',
}

export enum DepositAddressPairEnum {
    ETH_ETH = 'ETH_ETH',
    USDT_ETH = 'USDT_ETH',
    USDT_BSC = 'USDT_BSC',
    BTC_BTC = 'BTC_BTC',
}

export enum BuyEggsEnum {
    ONE = 'ONE',
    TOW = 'TOW',
    THREE = 'THREE',
    FOUR = 'FOUR',
    LOADING = 'LOADING',
    PENDING_PAYMENT = 'PENDING_PAYMENT',
    // waiting for the transfer of eggs
    PENDING_TRANSFER_EGGS = 'PENDING_TRANSFER_EGGS',
    STATUS_SUCCESSFUL = 'STATUS_SUCCESSFUL',
    STATUS_UNSUCCESSFUL = 'STATUS_UNSUCCESSFUL',
    EXCHANGE_WAS_SUCCESSFUL = 'EXCHANGE_WAS_SUCCESSFUL',
}

export enum IPaymentLogStatus {
    fundsSent = 'Confirmation of funds sent',
    moneyArrived = 'Money arrived',
    inactiveDeposit = 'Inactive deposit',
    eggsTransferred = 'Eggs transferred',
    translationError = 'Translation error',
}
