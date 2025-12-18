import {NextFunction, Request, Response} from "express";
import {callRequestWithToken, signUp} from "../services/authService";
import {
    addFriend,
    deleteFriend,
    getFriends,
    getGroups,
    getUserInfo,
    saveFCM,
    updateUserInfo
} from "../services/userService";

export async function GetUserInfo(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, getUserInfo);
        res.json(info);
    } catch (err) {
        next(err);
    }
}

export async function UpdateUserInfo(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, updateUserInfo, _req.body);
        res.json(info);
    } catch (err) {
        next(err);
    }
}

export async function GetFriends(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, getFriends);
        res.json(info);
    } catch (err) {
        next(err);
    }
}

export async function PostFriendship(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, addFriend, _req.body);
        res.json(info);
    } catch (err) {
        next(err);
    }
}

export async function DeleteFriendship(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, deleteFriend, _req.body);
        res.json(info);
    } catch (err) {
        next(err);
    }
}

export async function GetGroups(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, getGroups);
        res.json(info);
    } catch (err) {
        next(err);
    }
}

export async function SaveFCM(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const info = await callRequestWithToken(token, saveFCM, _req.body.token);
        res.json(info);
    } catch (err) {
        next(err);
    }
}