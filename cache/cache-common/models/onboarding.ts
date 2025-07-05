import { model, Schema } from 'mongoose';

export interface OnboardingProps {
    addressId: string;
    refferalId?: string;
    quest1CompletedAmount: number;
    quest2CompletedAmount: number;
    quest3IsCompleted: boolean;
}

const { Types } = Schema;

const OnboardingSchema = new Schema<OnboardingProps>({
    addressId: { type: Types.String, index: true, unique: true },
    refferalId: { type: Types.String },
    quest1CompletedAmount: { type: Types.Number, index: true },
    quest2CompletedAmount: { type: Types.Number, index: true },
    quest3IsCompleted: { type: Types.Boolean, index: true },
});

const OnboardingModel = model<OnboardingProps>('Onboarding', OnboardingSchema, 'onboarding-users');

export default OnboardingModel;
