import { S3Event } from "aws-lambda";

export const handler = (event: S3Event) => {

}

const decodeBasicAuth = (basicAuthHeaderValue: string) => {
    const buffer = Buffer.from(basicAuthHeaderValue)
    const decodedHeader = buffer.toString('base64')
    const loginCredentials = decodedHeader.split(':')
    const username = loginCredentials[0]
    const password = loginCredentials.slice(1).join("")
    return {
        "username": username,
        "password": password
    }
}