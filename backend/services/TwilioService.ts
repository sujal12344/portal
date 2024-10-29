import twilio, { type Twilio } from 'twilio';
import type { PhoneNumberInstance } from 'twilio/lib/rest/lookups/v1/phoneNumber';
import type { ServiceContext } from 'twilio/lib/rest/verify/v2/service';
import type { VerificationInstance } from 'twilio/lib/rest/verify/v2/service/verification';
import type { VerificationCheckInstance } from 'twilio/lib/rest/verify/v2/service/verificationCheck';

class TwilioService {
    private static inst: Twilio;

    private static get instance() {
        if (!TwilioService.inst) {
            TwilioService.inst = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN, {
                lazyLoading: true,
            });
        }

        return TwilioService.inst;
    }

    private static get verifyService(): ServiceContext {
        return TwilioService.instance.verify.services('VA6a67219752a6ab8bdc01b5c7f5605964');
    }

    static sendVerificationCode(phoneNumber: string): Promise<VerificationInstance> {
        return TwilioService.verifyService.verifications.create({ to: phoneNumber, channel: 'sms' });
    }

    static checkVerificationCode(phoneNumber: string, code: string): Promise<VerificationCheckInstance> {
        return TwilioService.verifyService.verificationChecks.create({ to: phoneNumber, code });
    }

    static verifyPhoneNumber(phoneNumber: string): Promise<PhoneNumberInstance> {
        return TwilioService.instance.lookups.v1.phoneNumbers(phoneNumber).fetch();
    }
}

export default TwilioService;
