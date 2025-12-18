import {NextFunction, Request, Response} from "express";
import {callRequestWithToken} from "../services/authService";
import {
    deleteGroup,
    getExpenses,
    getGroup,
    getPayInfos,
    getPersonalBalance,
    payDebtsToGroup,
    postExpense,
    postGroup
} from "../services/groupService";

export async function GetGroup(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, getGroup, _req.body.groupId);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function PostGroup(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, postGroup, _req.body);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function GetExpenses(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, getExpenses, _req.body.groupId);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function PostExpense(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, postExpense, _req.body);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function GetPersonalBalance(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, getPersonalBalance, _req.body.userId, _req.body.groupId);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function GetPaymentInfo(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, getPayInfos, _req.body.groupId);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function PayDebtsToGroup(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, payDebtsToGroup, _req.body.groupId);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

export async function DeleteGroup(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = _req.header("token")!
        const group = await callRequestWithToken(token, deleteGroup, _req.body.groupId);
        res.json(group);
    } catch (err) {
        next(err);
    }
}

