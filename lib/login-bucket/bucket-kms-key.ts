import * as kms from 'aws-cdk-lib/aws-kms'
import * as iam from 'aws-cdk-lib/aws-iam'
import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs'

const adminKeyPolicy = new iam.PolicyDocument({
    statements: [
        new iam.PolicyStatement({
            "sid": "AdminBucketKeyAccess",
            "effect": iam.Effect.ALLOW,
            "resources": [
                "*"
            ],
            "actions": ["kms:*"],
            "principals": [
                new iam.ArnPrincipal("arn:aws:iam::447597842280:root"),
                new iam.ArnPrincipal("arn:aws:iam::447597842280:user/dale"),
                new iam.ArnPrincipal("arn:aws:iam::447597842280:role/emily-system-admin")
            ]
        })
    ]
})

export const createBucketKmsKey = (scope: Construct) => new kms.Key(scope, 'DyanmicDnsKey', {
    removalPolicy: cdk.RemovalPolicy.DESTROY,
    pendingWindow: cdk.Duration.days(7),
    alias: "alias/dynamic-dns-key-login",
    description: "KMS key for encrypting objects in the login S3 bucket.",
    enableKeyRotation: false,
    policy: adminKeyPolicy
})