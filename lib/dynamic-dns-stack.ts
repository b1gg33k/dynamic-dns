import * as cdk from 'aws-cdk-lib';
import { aws_s3 as s3 } from 'aws-cdk-lib'
import { Construct } from 'constructs';
import { createTestLambda } from './lambda/index';
import { createLoginS3Bucket } from './bucket';
import { createBucketAccessRole } from './bucket-access-role';
import { createBucketKmsKey } from './bucket-kms-key';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class DynamicDnsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    const loginBucketKey = createBucketKmsKey(this)
    const loginS3Bucket = createLoginS3Bucket(this, loginBucketKey)
    const bucketAccessRole = createBucketAccessRole(this)
    createTestLambda(this, loginS3Bucket.bucketName, bucketAccessRole)
  }
}
