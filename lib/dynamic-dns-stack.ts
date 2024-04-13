import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import {
  createAuthorizerLambda,
  createTestUpdateLambda,
} from './lambda/index';
import { createLoginS3Bucket } from './login-bucket/bucket';
import { createBucketAccessRole } from './login-bucket/bucket-access-role';
import { createBucketKmsKey } from './login-bucket/bucket-kms-key';
import { createConfiguredApiGateway } from './apigateway';
import { createAcmCertificate } from './acm-certificate';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class DynamicDnsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    const loginBucketKey = createBucketKmsKey(this)
    const loginS3Bucket = createLoginS3Bucket(this, loginBucketKey)
    const bucketAccessRole = createBucketAccessRole(this)
    const updateLambda = createTestUpdateLambda(this)
    const authorizerLambda = createAuthorizerLambda(this, loginS3Bucket.bucketName, bucketAccessRole)
    const certificate = createAcmCertificate(this)
    createConfiguredApiGateway({ scope: this, updateLambda, authorizerLambda, certificate })
  }
}
