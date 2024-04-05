import * as s3 from 'aws-cdk-lib/aws-s3'
import * as cdk from 'aws-cdk-lib/core'
import { Construct } from 'constructs'

export const createLoginS3Bucket = (scope: Construct) => new s3.Bucket(scope, 'LoginS3Bucket', {
    bucketName: 'dynamic-dns-login',
    autoDeleteObjects: true,
    removalPolicy: cdk.RemovalPolicy.DESTROY
})