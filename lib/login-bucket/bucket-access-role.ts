import * as iam from 'aws-cdk-lib/aws-iam'
import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs'

const readBucketAccessPolicy = new iam.PolicyDocument({
    statements: [
        new iam.PolicyStatement({
            "sid": "LoginBucketList",
            "effect": iam.Effect.ALLOW,
            "resources": [
                "arn:aws:s3:::dynamic-dns-login"
            ],
            "actions": [
                "s3:ListBucket"
            ]
        }),
        new iam.PolicyStatement({
            "sid": "LoginBucketGetObject",
            "effect": iam.Effect.ALLOW,
            "resources": [
                "arn:aws:s3:::dynamic-dns-login/*"
            ],
            "actions": [
                "s3:GetObject"
            ]
        })
    ]
})

export const createBucketAccessRole = (scope: Construct) => new iam.Role(scope, 'LoginBucketAccessRole', {
    roleName: "DynamicDnsLoginBucketRole",
    assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    inlinePolicies: {
        ReadBucketAccess: readBucketAccessPolicy
    }
})