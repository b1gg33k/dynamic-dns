import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'path'
import { Bucket } from 'aws-cdk-lib/aws-s3';
import { IRole } from 'aws-cdk-lib/aws-iam';

export const createTestAuthorizerLambda = (scope: Construct, loginBucketName: string, role: IRole) => new NodejsFunction(scope, 'test-authorizer-lambda',  {
    runtime: lambda.Runtime.NODEJS_20_X,
    memorySize: 1024,
    timeout: cdk.Duration.seconds(5),
    handler: 'handler',
    entry: path.join(__dirname, '/authorizer.ts'),
    environment: {
        REGION: cdk.Stack.of(scope).region,
        AVAILABILITY_ZONES: JSON.stringify(
            cdk.Stack.of(scope).availabilityZones
        ),
        loginBucketName
    },
    role
})

export const createTestUpdateLambda = (scope: Construct) => new NodejsFunction(scope, 'test-update-lambda', {
    runtime: lambda.Runtime.NODEJS_20_X,
    memorySize: 1024,
    timeout: cdk.Duration.seconds(5),
    handler: 'handler',
    entry: path.join(__dirname, '/update.ts'),
    environment: {
        REGION: cdk.Stack.of(scope).region,
        AVAILABILITY_ZONES: JSON.stringify(
            cdk.Stack.of(scope).availabilityZones
        )
    }
})