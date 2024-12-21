import AWS, { S3 } from 'aws-sdk';

import { configService } from './config/ConfigService';
import { goldenEggModel } from './database';
import { RequestException } from './structures/exceptions';
import { attempt, log } from './utils';

const S3_ACCESS_KEY = configService.getValue('S3_ACCESS_KEY');
const S3_SECRET_KEY = configService.getValue('S3_SECRET_KEY');
const S3_BUCKET = configService.getValue('S3_BUCKET');
const S3_ENDPOINT = configService.getValue('S3_ENDPOINT');
const S3_USE_ENDPOINT = configService.getValue('S3_USE_ENDPOINT');

export class ShotsService {
    s3Bucket: S3;
    constructor() {
        console.log(S3_ACCESS_KEY, S3_BUCKET, S3_ENDPOINT, S3_USE_ENDPOINT);
        this.s3Bucket = new AWS.S3(
            S3_USE_ENDPOINT === 'true'
                ? {
                      endpoint: S3_ENDPOINT,
                      accessKeyId: S3_ACCESS_KEY,
                      s3BucketEndpoint: true,
                      secretAccessKey: S3_SECRET_KEY,
                      params: {
                          bucket: S3_BUCKET,
                      },
                  }
                : {
                      accessKeyId: S3_ACCESS_KEY,
                      secretAccessKey: S3_SECRET_KEY,
                      signatureVersion: 'v4',
                      region: 'eu-central-1',
                  },
        );
    }

    getShotUrl(eggId: string) {
        return this.s3Bucket.getSignedUrlPromise('getObject', {
            Key: eggId,
            Bucket: S3_BUCKET,
        });
    }

    getShot(eggId: string) {
        return this.s3Bucket
            .getObject({
                Key: eggId,
                Bucket: S3_BUCKET,
            })
            .promise();
    }

    uploadShot(eggId: string, imageBody: string, hadSalt: boolean): Promise<S3.PutObjectOutput> {
        const buf = Buffer.from(imageBody.replace(/^data:image\/\w+;base64,/, ''), 'base64');
        const data = {
            Key: eggId,
            Body: buf,
            ContentEncoding: 'base64',
            ContentType: 'image/jpeg',
            Bucket: S3_BUCKET,
        };
        //eslint-disable-next-line no-async-promise-executor
        return new Promise<S3.PutObjectOutput>(async (resolve, reject) => {
            this.s3Bucket.putObject(data, function (err, response) {
                if (err) {
                    log('[ERROR][UPLOAD PHOTO]', err);

                    reject(new RequestException('Bad Request', 'Error while verifying opened egg', { origin: err }));
                } else {
                    resolve(response);
                }
            });

            if (!hadSalt) {
                const egg = await attempt(() => goldenEggModel.exists({ eggId }).exec(), {
                    maxAttempts: 5,
                    interAttemptsSleepTime: 1000,
                    isResultSatisfies: (res) => res != null,
                }).catch((e) => {
                    log('[ERROR][NO SALT]', e);
                    return null;
                });
                if (egg) {
                    await goldenEggModel.findByIdAndUpdate(egg._id, { $set: { imageHasNoSalt: true } });
                }
            }
        });
    }

    uploadLivenessShot(userAddress: string, imageBody: string) {
        const buf = Buffer.from(imageBody.replace(/^data:image\/\w+;base64,/, ''), 'base64');
        const data = {
            Key: `liveness-check/${userAddress}`,
            Body: buf,
            ContentEncoding: 'base64',
            ContentType: 'image/jpeg',
            Bucket: S3_BUCKET,
        };
        //eslint-disable-next-line no-async-promise-executor
        return new Promise(async (resolve, reject) => {
            this.s3Bucket.putObject(data, function (err, response) {
                if (err) {
                    log('[ERROR][UPLOAD PHOTO]', err);

                    reject(err);
                } else {
                    resolve(response);
                }
            });
        });
    }
}

const shotsService = new ShotsService();

export default shotsService;
