import * as s3 from 'aws-cdk-lib/aws-s3'
import * as cdk from 'aws-cdk-lib/core'
import { Key } from 'aws-cdk-lib/aws-kms'
import { Construct } from 'constructs'

export const createLoginS3Bucket = (scope: Construct, key: Key) => new s3.Bucket(scope, 'LoginS3Bucket', {
    bucketName: 'dynamic-dns-login',
    autoDeleteObjects: true,
    removalPolicy: cdk.RemovalPolicy.DESTROY,
    encryption: s3.BucketEncryption.KMS,
    encryptionKey: key
})