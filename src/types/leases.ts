export default interface ILease {
    id: string;
    originTransactionId: string;
    sender: string;
    recipient: string;
    amount: number;
    height: number;
    status: string;
    cancelHeight: number | null;
    cancelTransactionId: string | null;
}
