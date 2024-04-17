const handler = async (event: any) => {
    try {
        const body = JSON.parse(event.body)
        if (body.domainName) console.log(`FQDN: ${body.domainName}`)
        else throw new Error("Domain name missing from body")
        console.log(`Source IP: ${event['requestContext']['http']['sourceIp']}`)
        return {
            body: JSON.stringify({ message: "Update successful" }),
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

module.exports = { handler }