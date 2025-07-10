export interface IUserPageHistory {
    id: string;
    operation: string;
    balance: Array<{ token: string; amount: number }>;
    date: Date;
}
