import {Router} from "express";
import {
    DeleteGroup,
    GetExpenses,
    GetGroup,
    GetPaymentInfo,
    GetPersonalBalance, PayDebtsToGroup,
    PostExpense,
    PostGroup
} from "../controllers/groupController";

const router = Router()

router.post("/getinfo", GetGroup)
router.post("/post", PostGroup)
router.post("/getexpenses", GetExpenses)
router.post("/postexpense", PostExpense)
router.post("/personalbalance", GetPersonalBalance)
router.post("/paymentinfo", GetPaymentInfo)
router.post("/paydebts", PayDebtsToGroup)
router.post("/delete", DeleteGroup)
export default router;