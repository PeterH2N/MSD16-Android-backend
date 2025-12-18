
import {BackendResponse} from "../backendResponse";
import {prisma} from "../prisma/prisma";
import {User} from "@prisma/client";

export async function getUserInfo(userId: number): Promise<BackendResponse> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    return new BackendResponse(user, "", "User doesn't exist");
}

export async function updateUserInfo(userId: number, user: User): Promise<BackendResponse> {
    await prisma.user.update({where: {id: userId}, data: {name: user.name, birthdate: user.birthdate}});
    return new BackendResponse("", "User updated successfully");
}

export async function getFriends(userId: number): Promise<BackendResponse> {
    const user = await prisma.user.findUnique({where: {id: userId}, include: {friends: true}});
    if (!user) return new BackendResponse(null, "", "User not found");
    return new BackendResponse(user.friends)
}

export async function addFriend(userId: number, _friend: User): Promise<BackendResponse> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return new BackendResponse(null, "", "User not found");
    const friend = await prisma.user.findUnique({where: {phone_number: _friend.phone_number}});
    if (!friend) return new BackendResponse(null, "", "No user found with phone number");

    await prisma.user.update({where: {id: userId},
        data: {
        friends: {
            connect: [{id: friend.id}]
        }}});
    await prisma.user.update({where: {id: friend.id},
        data: {
            friends: {
                connect: [{id: userId}]
            }}});

    return new BackendResponse("", "User added successfully");
}

export async function deleteFriend(userId: number, _friend: User): Promise<BackendResponse> {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return new BackendResponse(null, "", "User not found");
    const friend = await prisma.user.findUnique({where: {phone_number: _friend.phone_number}});
    if (!friend) return new BackendResponse(null, "", "No user found with phone number");

    await prisma.user.update({where: {id: userId},
        data: {
            friends: {
                disconnect: [{id: friend.id}]
            }}});
    await prisma.user.update({where: {id: friend.id},
        data: {
            friends: {
                disconnect: [{id: userId}]
            }}});

    return new BackendResponse("", "Friend removed successfully");
}

export async function getGroups(userId: number): Promise<BackendResponse> {
    const user = await prisma.user.findUnique({where: {id: userId}, include: {groups: true}});
    if (!user) return new BackendResponse(null, "", "User does not exist");
    return new BackendResponse(user.groups)
}

export async function saveFCM(userId: number, FCM: string): Promise<BackendResponse> {

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            FCM: {
                set: FCM
            }
        }
    })

    return new BackendResponse("", "Saved")
}