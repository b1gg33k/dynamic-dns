import * as cdk from 'aws-cdk-lib';
import { aws_s3 as s3 } from 'aws-cdk-lib'
import { Construct } from 'constructs';
import { createTestLambda } from './lambda/index';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class DynamicDnsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const lambdaFunction = createTestLambda(this)
  }
}
