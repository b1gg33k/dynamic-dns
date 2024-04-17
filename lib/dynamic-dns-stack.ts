import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import {
  createAuthorizerLambda,
  createUpdateLambda,
} from './lambda/index';
import { createLoginS3Bucket } from './login-bucket/bucket';
import { createBucketAccessRole } from './login-bucket/bucket-access-role';
import { createBucketKmsKey } from './login-bucket/bucket-kms-key';
import { createConfiguredApiGateway } from './apigateway';
import { createAcmCertificate } from './acm-certificate';
import { HostedZone } from 'aws-cdk-lib/aws-route53';

export class DynamicDnsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    const loginBucketKey = createBucketKmsKey(this)
    const loginS3Bucket = createLoginS3Bucket(this, loginBucketKey)
    const bucketAccessRole = createBucketAccessRole(this, loginBucketKey)
    const authorizerLambda = createAuthorizerLambda(this, loginS3Bucket.bucketName, bucketAccessRole)
    const hostedZone = HostedZone.fromHostedZoneId(this, "B1gg33kHostedZone", "ZTVT4ED07MH6P")
    const certificate = createAcmCertificate(this, hostedZone)
    const updateLambda = createUpdateLambda(this, hostedZone)
    createConfiguredApiGateway({ scope: this, updateLambda, authorizerLambda, certificate })
  }
}
