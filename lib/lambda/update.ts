import * as aws from "aws-sdk"

const handler = async (event: any) => {
    try {
        const fqdn = getFqdnFromRequest(event)
        console.log(`FQDN: ${fqdn}`)
        console.log(`Source IP: ${event['requestContext']['http']['sourceIp']}`)
        const domainNameElements = parseDomainName(fqdn)
        const hostedZone = await getHostedZoneFromName(domainNameElements.hostedZoneName)
        return {
            body: JSON.stringify({ message: `Successfully retrieved hosted zone ${hostedZone.Name}` }),
            statusCode: 200,
        }
    } catch (error: any) {
        console.error(`Encountered error updating resource: ${error.message}`)
        return {
            body: JSON.stringify({ message: "Unable to update resource" }),
            statusCode: 500
        }
    }
}

const getFqdnFromRequest = (event: any) => {
    if (event["queryStringParameters"]["fqdn"]) return event["queryStringParameters"]["fqdn"]
    else throw new Error("FQDN missing from query parameters")
}

const parseDomainName = (domainName: string) => {
    const labels = domainName.split(".")
    if (labels.length != 3) throw new Error("Malformatted domain name")
    const hostedZoneName = addDotToEndOfDomainName(`${labels[1]}.${labels[2]}`)
    console.log(`Formatted domain name: ${hostedZoneName}`)
    return {
        "subdomain": labels[0],
        hostedZoneName
    }
}

const addDotToEndOfDomainName = (domainName: string) => domainName.replace(/(\.$)|((?=[^\.])$)/, ".")

const getHostedZoneFromName = async (name: string) => {
    const route53 = new aws.Route53()
    const response = await route53.listHostedZones().promise()
    const hostedZone = response?.HostedZones.filter(zone => {
        return zone.Name === name
    })
    if (!hostedZone[0]) throw new Error("No hosted zone for specified domain name")
    return hostedZone[0]
}

module.exports = { handler }