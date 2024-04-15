const handler = async (event: any) => {
    console.log(`Source IP: ${event['requestContext']['http']['sourceIp']}`)
    return {
        body: JSON.stringify({ message: "Update successful" }),
        statusCode: 200,
    }
}

module.exports = { handler }