import { IdentitySource } from 'aws-cdk-lib/aws-apigateway'
import {
    CorsHttpMethod,
    DomainName,
    HttpApi,
    HttpMethod,
    IHttpAuthorizer,
    IHttpRouteAuthorizer
} from 'aws-cdk-lib/aws-apigatewayv2'
import { HttpLambdaAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers'
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations'
import { Certificate } from 'aws-cdk-lib/aws-certificatemanager'
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs'
import { Construct } from 'constructs'

type ConfiguredApiGatewayProps = {
    scope: Construct,
    updateLambda: NodejsFunction,
    authorizerLambda: NodejsFunction,
    certificate: Certificate
}

export const createConfiguredApiGateway = (props: ConfiguredApiGatewayProps) => {
    const { scope, updateLambda, authorizerLambda, certificate } = props
    const apiDomainName = new DomainName(scope, "DynamicDNSApiDomainName", {
        domainName: "dns.b1gg33k.com",
        certificate
    })
    const apiGateway = createHttpApiGateway(scope, apiDomainName)
    const authorizer = new HttpLambdaAuthorizer('UpdateAuthorizer', authorizerLambda, {
        identitySource: ["$request.header.Authorization"]
    })
    addUpdateRoute(apiGateway, updateLambda, authorizer)
    return apiGateway
}

const createHttpApiGateway = (scope: Construct, domainName: DomainName) => new HttpApi(scope, 'DynamicDnsApiGateway', {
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
    },
    defaultDomainMapping: {
        domainName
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