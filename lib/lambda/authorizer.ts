import {
    PolicyDocument,
    PolicyStatement,
    Effect
} from "aws-cdk-lib/aws-iam"
import * as AWS from "aws-sdk"

type LoginList = Record<string, string>

const handler = async (event: any) => {
    try {
        const authHeader = event.headers["Authorization"] || event.headers["authorization"] || ""
        const providedLogin = decodeBasicAuth(authHeader)
        const logins = await getLoginsFromBucket()
        const allowApiAccess = isLoginValid(providedLogin.username, providedLogin.password, logins)
        const policyDocument = createApiPolicyDocument(allowApiAccess, event['methodArn'])
        return {
            principalId: decodeLoginFromHeader(authHeader),
            policyDocument
        }
    } catch (e: any) {
        console.error("Invalid authorization. Error: ", e.message)
        throw new Error('Unauthorized')
    }

}

const isLoginValid = (username: string, password: string, logins: LoginList) => {
    if (logins[username] && logins[username] === password) return true
    else return false
}

const getLoginsFromBucket = async () => {
    const s3 = new AWS.S3()
    const bucketName = process.env.loginBucketName || ""
    const parameters = { Bucket: bucketName, Key: "login.json" }
    const response = await s3.getObject(parameters).promise()
    return JSON.parse(response.Body?.toString('utf-8') || "").logins as LoginList
}

const decodeLoginFromHeader = (basicAuthHeaderValue: string) => {
    const encodedLogin = basicAuthHeaderValue.replace("Basic ", "")
    const buffer = Buffer.from(encodedLogin, 'base64')
    return buffer.toString('utf-8')
}

const decodeBasicAuth = (basicAuthHeaderValue: string) => {
    const decodedLogin = decodeLoginFromHeader(basicAuthHeaderValue)
    const loginCredentials = decodedLogin.split(':')
    return {
        "username": loginCredentials[0],
        "password": loginCredentials.slice(1).join("")
    }
}

const createApiPolicyDocument = (allow: boolean, methodArn: string) => new PolicyDocument({
    statements: [
        new PolicyStatement({
            "sid": "ApiInvoke",
            "effect": allow ? Effect.ALLOW : Effect.DENY,
            "resources": [
                methodArn
            ],
            "actions": [
                "execute-api:Invoke"
            ]
        })
    ]
})

module.exports = { handler }