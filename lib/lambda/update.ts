const handler = async (event: any) => {
    return {
        body: JSON.stringify({message: "Update successful"}),
        statusCode: 200,
    }
}

module.exports = {handler}