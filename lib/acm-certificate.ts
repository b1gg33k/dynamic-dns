import * as cdk from 'aws-cdk-lib'
import { HostedZone } from 'aws-cdk-lib/aws-route53'
import { Construct } from 'constructs'
import { Certificate, CertificateValidation } from 'aws-cdk-lib/aws-certificatemanager'

export const createAcmCertificate = (scope: Construct) => {
    const hostedZone = HostedZone.fromHostedZoneId(scope, "B1gg33kHostedZone", "ZTVT4ED07MH6P")
    return new Certificate(scope, 'B1gg33kCertificate', {
        domainName: "dns.b1gg33k.com",
        certificateName: "DynamicDNSAPIGatewayCertificate",
        validation: CertificateValidation.fromDns(hostedZone)
    })
}