import {NextFunction, Request, Response} from "express";
import {signIn, signOut, signUp, validateToken} from "../services/authService"
import {BackendResponse} from "../backendResponse";

export async function PostSignUp(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const token = await signUp(_req.body);
        res.json(token);
    } catch (err) {
        next(err);
    }
}

export async function PostSignIn(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const backendResponse = await signIn(_req.body);
        res.json(backendResponse);
    } catch (err) {
        next(err);
    }
}

export async function PostSignOut(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const response = await signOut(_req.body.token);
        res.json(response);
    } catch (err) {
        next(err);
    }
}

export async function PostValidate(
    _req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const isValid = await validateToken(_req.body.token);
        res.json(isValid);
    } catch (err) {
        next(err);
    }
}

