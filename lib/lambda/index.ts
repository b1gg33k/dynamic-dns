import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam'
import { Construct } from 'constructs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'path';
import { IRole, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { IHostedZone } from 'aws-cdk-lib/aws-route53';

export const createAuthorizerLambda = (scope: Construct, loginBucketName: string, role: IRole) => new NodejsFunction(scope, 'DynamicDnsAuthorizerLambda', {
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

export const createUpdateLambda = (scope: Construct, hostedZone: IHostedZone) => {
    const updateLambda = new NodejsFunction(scope, 'DynamicDnsUpdateLambda', {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        timeout: cdk.Duration.seconds(5),
        handler: 'handler',
        entry: path.join(__dirname, '/update.ts'),
        environment: {
            REGION: cdk.Stack.of(scope).region,
            AVAILABILITY_ZONES: JSON.stringify(
                cdk.Stack.of(scope).availabilityZones
            ),
            hostedZoneId: hostedZone.hostedZoneId,
        }
    })
    addRoute53RecordsPolicy(updateLambda, hostedZone)
    return updateLambda
}

const addRoute53RecordsPolicy = (lambda: NodejsFunction, hostedZone: IHostedZone) => {
    const policy = new PolicyStatement({
        "sid": "Route53Records",
        "effect": iam.Effect.ALLOW,
        "resources": [
            `arn:aws:route53:::hostedzone/${hostedZone.hostedZoneId}`
        ],
        "actions": [
            "route53:ListResourceRecordSetsCommand",
            "route53:ChangeResourceRecordSets",
            "route53:ListResourceRecordSets"
        ]
    })
    lambda.addToRolePolicy(policy)
}