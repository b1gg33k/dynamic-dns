import { IdentitySource } from 'aws-cdk-lib/aws-apigateway'
import {
    CorsHttpMethod,
    HttpApi,
    HttpMethod,
    IHttpAuthorizer,
    IHttpRouteAuthorizer
} from 'aws-cdk-lib/aws-apigatewayv2'
import { HttpLambdaAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers'
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs'
import { Construct } from 'constructs'

export const createConfiguredApiGateway = (scope: Construct, updateLambda: NodejsFunction, authorizerLambda: NodejsFunction) => {
    const apiGateway = createHttpApiGateway(scope)
    const authorizer = new HttpLambdaAuthorizer('UpdateAuthorizer', authorizerLambda, {
        identitySource: ["$request.header.Authorization"]
    })
    addUpdateRoute(apiGateway, updateLambda, authorizer)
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

const addUpdateRoute = (apiGateway: HttpApi, updateLambda: NodejsFunction, authorizer: IHttpRouteAuthorizer) => {
    apiGateway.addRoutes({
        path: '/update',
        methods: [HttpMethod.GET],
        integration: new HttpLambdaIntegration(
            'update-lambda-integration',
            updateLambda
        ),
        authorizer
    })
}