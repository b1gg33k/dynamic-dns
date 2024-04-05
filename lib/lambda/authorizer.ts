const handler = async (event: any) => {
    try { 
        const login = decodeBasicAuth(event.headers["Authorization"])
        console.log(JSON.stringify(login))
        if (login.username == "testUsername" && login.password == "testPassword") {
            return {
                body: JSON.stringify({message: "Login successful"}),
                statusCode: 200,
            }
        } else {
            return {
                body: JSON.stringify({message: "Unable to authorize request"}),
                statusCode: 403
            }
        }
    } catch(e: any) {
        return {
            body: JSON.stringify({
                message: "Internal error",
                error: e.message
            }),
            statusCode: 500
        }
    }

}

const decodeBasicAuth = (basicAuthHeaderValue: string) => {
    const encodedLogin = basicAuthHeaderValue.replace("Basic ", "")
    const buffer = Buffer.from(encodedLogin, 'base64')
    const decodedHeader = buffer.toString('utf-8')
    const loginCredentials = decodedHeader.split(':')
    return {
        "username": loginCredentials[0],
        "password": loginCredentials.slice(1).join("")
    }
}

module.exports = { handler }