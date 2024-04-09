import {
    CorsHttpMethod,
    HttpApi,
    HttpMethod
} from 'aws-cdk-lib/aws-apigatewayv2'
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs'
import { Construct } from 'constructs'

export const createConfiguredApiGateway = (scope: Construct, updateLambda: NodejsFunction) => {
    const apiGateway = createHttpApiGateway(scope)
    addUpdateRoute(apiGateway, updateLambda)
    return apiGateway
} 

const createHttpApiGateway = (scope: Construct) => new HttpApi(scope, 'DynamicDnsApiGateway', {
    description: 'HTTP API for dynamic DNS',
    corsPreflight: {
        allowHeaders: [
            'Content-Type',
            'X-Amz-Date',
            'Authorization',
            'X-Api-Key'
        ],
        allowMethods: [
            CorsHttpMethod.GET
        ],
        allowOrigins: ["*"]
    }
})

const addUpdateRoute = (apiGateway: HttpApi, updateLambda: NodejsFunction) => {
    apiGateway.addRoutes({
        path: '/update',
        methods: [HttpMethod.GET],
        integration: new HttpLambdaIntegration(
            'update-lambda-integration',
            updateLambda
        )
    })
}