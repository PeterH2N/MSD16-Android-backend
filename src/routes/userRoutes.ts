import {Router} from "express";
import {PostSignIn} from "../controllers/authController";
import {
    DeleteFriendship,
    GetFriends,
    GetGroups,
    GetUserInfo,
    PostFriendship, SaveFCM,
    UpdateUserInfo
} from "../controllers/userController";

const router = Router()

router.get("/getinfo", GetUserInfo)
router.post("/update", UpdateUserInfo);
router.get("/friends", GetFriends)
router.post("/friends/add", PostFriendship);
router.post("/friends/remove", DeleteFriendship);
router.get("/groups", GetGroups)
router.post("/fcm", SaveFCM)

export default router;