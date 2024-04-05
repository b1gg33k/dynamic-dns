import * as AWS from "aws-sdk"

type LoginList = Record<string, string>

const handler = async (event: any) => {
    try { 
        const providedLogin = decodeBasicAuth(event.headers["Authorization"])
        console.log(JSON.stringify(providedLogin))
        const logins = await getLoginsFromBucket()
        if (isLoginValid(providedLogin.username, providedLogin.password, logins)) {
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

const isLoginValid = (username: string, password: string, logins: LoginList) => {
    if (logins[username] && logins[username] === password) return true
    else return false 
}

const getLoginsFromBucket = async () => {
    const s3 = new AWS.S3()
    const bucketName = process.env.loginBucketName || ""
    const parameters = { Bucket: bucketName, Key: "login.json"}
    const response = await s3.getObject(parameters).promise()
    return JSON.parse(response.Body?.toString('utf-8') || "").logins as LoginList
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