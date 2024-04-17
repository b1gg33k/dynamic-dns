import * as iam from 'aws-cdk-lib/aws-iam'
import { Key } from 'aws-cdk-lib/aws-kms'
import { Construct } from 'constructs'

export const createBucketAccessRole = (scope: Construct, kmsKey: Key) => new iam.Role(scope, 'LoginBucketAccessRole', {
    roleName: "DynamicDnsLoginBucketRole",
    assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    inlinePolicies: {
        ReadBucketAccess: createBucketAccessPolicy(kmsKey)
    }
})

const createBucketAccessPolicy = (kmsKey: Key) => new iam.PolicyDocument({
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
        }),
        new iam.PolicyStatement({
            "sid": "CloudWatchLogStream",
            "effect": iam.Effect.ALLOW,
            "resources": ["*"],
            "actions": [
                "logs:CreateLogGroup",
                "logs:CreateLogStream",
                "logs:PutLogEvents"
            ]
        }),
        createLoginBucketDecryptPolicy(kmsKey)
    ]
})


const createLoginBucketDecryptPolicy = (kmsKey: Key) => new iam.PolicyStatement({
    "sid": "LoginBucketDecrypt",
    "effect": iam.Effect.ALLOW,
    "resources": [
        `arn:aws:kms:us-west-2:447597842280:key/${kmsKey.keyId}`
    ],
    "actions": [
        "kms:Decrypt"
    ]
})