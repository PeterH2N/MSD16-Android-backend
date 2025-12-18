import { Router } from "express";
import  "../services/authService"
import {
    PostSignIn,
    PostSignOut,
    PostSignUp,
    PostValidate
} from "../controllers/authController";

const router = Router()

router.post("/signin", PostSignIn)
router.post("/signout", PostSignOut)
router.post("/signup", PostSignUp)
router.post("/validate", PostValidate)

export default router