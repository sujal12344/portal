export interface SwapFiExchanger {
    success: boolean;
    height: number;
    data: {
        id: string;
        A_asset_balance: string;
        A_asset_id: string;
        B_asset_balance: string;
        B_asset_id: string;
        active: boolean;
        commission: number;
        commission_scale_delimiter: number;
        share_asset_id: string;
        share_asset_supply: string;
        version: string;
        first_harvest_height: number;
        A_asset_init: string;
        B_asset_init: string;
        share_limit_on_first_harvest: string;
        totalLiquidity: string;
        stakingIncome: string;
        txCount24: string;
        volume24: string;
        lpFees24: string;
        volume_current_period: string;
    };
}
