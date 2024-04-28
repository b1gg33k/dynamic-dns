import * as aws from "aws-sdk"
import { ResourceRecordSet, ResourceRecordSets } from "aws-sdk/clients/route53"

type DomainName = {
    recordName: string,
    subdomain: string,
    hostedZoneName: string
}

const handler = async (event: any) => {
    try {
        const fqdn = getFqdnFromRequest(event)
        console.log(`FQDN: ${fqdn}`)
        console.log(`Source IP: ${event['requestContext']['http']['sourceIp']}`)
        const domainNameElements = parseFqdn(fqdn)
        const hostedZone = await getHostedZoneFromName(domainNameElements.hostedZoneName)
        const recordValue = await getRecordValueFromHostedZone(hostedZone, domainNameElements.recordName)
        return {
            body: JSON.stringify({ message: `Successfully retrieved record of value ${recordValue}` }),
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

const parseFqdn = (fqdn: string) => {
    const labels = fqdn.split(".")
    if (labels.length < 3) throw new Error("Malformatted domain name")
    const hostedZoneName = `${labels[1]}.${labels[2]}.`
    const recordName = `${labels[0]}.${hostedZoneName}`
    return {
        "subdomain": labels[0],
        hostedZoneName,
        recordName
    } as DomainName
}

const getHostedZoneFromName = async (name: string) => {
    const route53 = new aws.Route53()
    const response = await route53.listHostedZones().promise()
    const hostedZone = response?.HostedZones.filter(zone => {
        return zone.Name === name
    })
    if (!hostedZone[0]) throw new Error("No hosted zone for specified domain name")
    return hostedZone[0]
}

const getRecordValueFromHostedZone = async (hostedZone: aws.Route53.HostedZone, recordName: string) => {
    const route53 = new aws.Route53()
    const response = await route53.listResourceRecordSets({
        HostedZoneId: hostedZone.Id
    }).promise()
    console.log(`RR sets: ${JSON.stringify(response.ResourceRecordSets)}`)
    return getRecordValueFromRecordSets(recordName, response.ResourceRecordSets)
}

const getRecordValueFromRecordSets = (recordToFind: string, set: ResourceRecordSets) => {
    const recordSet = set.find(record => record.Name == recordToFind)
    if (!recordSet) throw new Error("No resource record set for specified domain name")
    const record = recordSet.ResourceRecords?.[0]
    if (!record) throw new Error("No resource record for specified domain name")
    else return record.Value
}

module.exports = { handler }