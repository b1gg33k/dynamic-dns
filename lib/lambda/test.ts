import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as cdk from 'aws-cdk-lib';
import * as path from 'path';
import { Construct } from 'constructs';

export const createTestLambda = (scope:Construct) => new lambda.Function(scope, 'test-lambda-function',  {
    runtime: lambda.Runtime.NODEJS_20_X,
    memorySize: 1024,
    timeout: cdk.Duration.seconds(5),
    handler: 'index.main',
    code: lambda.Code.fromAsset(__dirname),
    environment: {
        REGION: cdk.Stack.of(scope).region,
        AVAILABILITY_ZONES: JSON.stringify(
            cdk.Stack.of(scope).availabilityZones
        )
    }
})