import {User} from "@prisma/client";
import {prisma} from "../prisma/prisma";
import {compare, hash} from "bcryptjs";
import {randomUUID} from "node:crypto";
import {BackendResponse} from "../backendResponse";

export async function signIn(user: User): Promise<BackendResponse> {
    console.log("Signing in: " + JSON.stringify(user));
    const users = await prisma.user.findMany()
    const db_user = await prisma.user.findUnique({
        where: { phone_number: user.phone_number }
    });
    if (db_user == null) { return new BackendResponse(null, "", "Invalid phone number") }
    if (db_user.password === "") return await createSession(db_user)

    const match = (await compare(user.password, db_user.password))
    if (match) return await createSession(db_user)
    console.log("Wrong password")
    return new BackendResponse(null, "", "Wrong password")
}

export async function validateToken(token: string):Promise<BackendResponse> {
    let userId =  Number.parseInt(token.split(":")[0])
    let sessions = await prisma.user_Session.findMany ({where: { user_id: userId }})

    if (!sessions) return new BackendResponse(false)
    for (let session of sessions) {
        if (await compare(token, session.token)) {
            return new BackendResponse(true)
        }
    }
    return new BackendResponse(false)
}

// sign out and delete session
export async function signOut(token: string): Promise<BackendResponse> {
    let userId =  Number.parseInt(token.split(":")[1])
    const sessions = await prisma.user_Session.findMany({where: { user_id: userId}});

    for (let session of sessions) {
        if (await compare(token, session.token)) {
            prisma.user_Session.delete({where: {token: session.token}});
        }
    }

    return new BackendResponse({})
}

export async function signUp(user: User): Promise<BackendResponse> {
    console.log("email: ", user.email)
    let db_user = await prisma.user.findUnique({where: { email: user.email }})
    if (db_user) {return new BackendResponse(null, "", "User with email already exists")}
    db_user = await prisma.user.findUnique({where: { phone_number: user.phone_number }})
    if (db_user) {return new BackendResponse(null, "", "User with phone number already exists")}

    let new_user = await prisma.user.create({data: {
            name: user.name,
            email: user.email,
            password: await hash(user.password, 10),
            phone_number: user.phone_number,
            birthdate: new Date(user.birthdate)
        }})
    return createSession(new_user)
}

export async function callRequestWithToken(token: string, request: (userId: number, ...args: any[]) => Promise<BackendResponse>, ...reqArgs: any[]): Promise<BackendResponse> {
    let userId =  Number.parseInt(token.split(":")[0])
    if (await validateToken(token)) {
        return request(userId, ...reqArgs)
    }
    return new BackendResponse(null, "", "Token not valid")
}


async function createSession(user: User): Promise<BackendResponse> {
    // generate session token
    let token = `${user.id}:${randomUUID().toString()}`
    let encryptedToken = await hash(token, 10)
    let session = {
        user_id: user.id,
        token: encryptedToken,
    }
    // store token
    await prisma.user_Session.create({data: session})
    return new BackendResponse(token)
}