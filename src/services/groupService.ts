import {BackendResponse} from "../backendResponse";
import {prisma} from "../prisma/prisma";
import {Decimal} from "@prisma/client/runtime/library";
import {Expense_Share, User} from "@prisma/client";

// @ts-ignore
type GroupWithMembers = prisma.GroupGetPayload<{
    include: {
        members: true
    }
}>

// @ts-ignore
type ExpenseWithShares = prisma.ExpenseGetPayload<{
    include: {
        expense_shares: true
    }
}>

type Debt = {
    fromId: number,
    toId: number,
    amount: Decimal
}

type DebtTransfer = {
    firstFromId: number,
    secondFromId: number,
    toId: number,
    amount: Decimal
}

type PayInfo = {
    user: User,
    amount: Decimal
}

type PayInfos = {
    payer: User,
    infos: PayInfo[],
    transfers: DebtTransfer[]
}


export async function getGroup(userId: number, groupId: number): Promise<BackendResponse> {
    const group = await prisma.group.findUnique({where: {id: groupId}, include: {members: true, expenses: {include: {expense_shares: true}}}});
    return new BackendResponse(group, "", "Group does not exist");
}

export async function postGroup(userId: number, group: GroupWithMembers): Promise<BackendResponse> {
    let pGroup = await prisma.group.create(
        {
            data: {
                name: group.name,
                members: { connect: group.members}
            },
            include: {members: true}
        }
    )
    return new BackendResponse(pGroup, "Group created successfully");
}

export async function deleteGroup(userId: number, groupId: number): Promise<BackendResponse> {

    let expenses = await prisma.expense.findMany({
        where: {group_id: groupId}
    })

    // delete shares
    for (let expense of expenses) {
        await prisma.expense_Share.deleteMany({
            where: {
                expense_id: expense.id
            }
        })
    }
    // delete expenses
    await prisma.expense.deleteMany({
        where: {
            group_id: groupId
        }
    })

    // disconnect members
    await prisma.group.update({
        where: {id: groupId},
        data: {
            members: {
                set: []
            }
        },
        include: {
            members: true
        }
    })

    // delete group
    await prisma.group.delete({
        where: {id: groupId},
    })

    return new BackendResponse("", "Successfully deleted group")
}

export async function getExpenses(userId: number, groupId: number): Promise<BackendResponse> {
    const group = await prisma.group.findUnique({
        where: {
            id: groupId
        },
        include: {
            expenses: {
                where: {
                    hidden: false
                },
                include: {
                    expense_shares: {
                        include: {user: true}
                    },
                    paid_by_user: true
                }
            }
        }
    }); // include shares, the user who paid, and the users who owe money

    if (!group) return new BackendResponse(null, "", "Group does not exist");
    return new BackendResponse(group.expenses, "Expenses found", "");
}

export async function postExpense(userId: number, expense: ExpenseWithShares): Promise<BackendResponse> {
    let pExpense = await prisma.expense.create(
        {
            data: {
                ...expense,
                expense_shares: {
                    create: expense.expense_shares.map((share: Expense_Share) => ({
                        ...share
                    }))
                },
                hidden: false
            },
            include: {paid_by_user: true, expense_shares: {include: {user: true}}}
        }
    )

    return new BackendResponse(pExpense, "Expense created", "Expense creation failed")
}

export async function getPersonalBalance(tokenUserId: number, userId: number, groupId: number): Promise<BackendResponse> {

    // get all expenses paid for by user
    let expensesPaidByUser: ExpenseWithShares = await prisma.expense.findMany({
        where: {
            paid_by_id: userId,
            group_id: groupId,
        },
        include: {
            expense_shares: true
        }
    })

    // calculate amount
    let amountPaidByUser: Decimal = expensesPaidByUser.reduce<Decimal>((acc: Decimal, n: ExpenseWithShares) => acc.add(totalAmountForShares(n.expense_shares)), new Decimal(0))

    // get all expense shares the user owes, to this group
    let sharesOwedByUser: Expense_Share[] = await prisma.expense_Share.findMany({
        where: {
            user_id: userId,
            expense: {
                is: {
                    group_id: groupId
                }
            }
        }
    })

    // get total amount of these shares
    let amountOwedByUser = totalAmountForShares(sharesOwedByUser)

    return new BackendResponse(amountPaidByUser.sub(amountOwedByUser))
}

export async function getPayInfos(userId: number, groupId: number): Promise<BackendResponse> {
    // this function only calculates, but does not execute any payments
    // get user
    let user = await prisma.user.findUnique({where: {id: userId}});
    if (user == null) return new BackendResponse(null, "", "User not found")

    // if balance is positive, return error
    let balance: Decimal = (await getPersonalBalance(userId, userId, groupId)).data
    if (balance.gt(new Decimal(0))) return new BackendResponse(null, "", "Balance is positive")

    // get debts
    let debts = await getDebts(userId, groupId)

    let payInfos: PayInfos = {
        payer: user,
        infos: new Array<PayInfo>,
        transfers: new Array<DebtTransfer>
    }

    // add all debts to payments
    for (let debt of debts) {
        if (debt.amount.gte(new Decimal(0))) continue

        let fromUser = await prisma.user.findUnique({where: {id: debt.fromId}})
        if (fromUser == null) return new BackendResponse(null, "", "User not found")

        payInfos.infos.push({
            user: fromUser,
            amount: debt.amount.mul(-1)
        })
    }

    // for each person
    for (let debtTo of debts) {
        // if debt is negative (user owes this member money) or 0, continue
        if (debtTo.amount.lte(new Decimal(new Decimal(0)))) continue

        // find a member that this user owes money to
        for (let debtFrom of debts) {
            // if we have exhausted this debt
            if (debtTo.amount.lte(new Decimal(0))) break
            if (debtFrom.amount.gte(new Decimal(0))) continue
            let amountFrom = debtFrom.amount.mul(-1) // make it positive
            // the maximum of the two values, with the ceiling being the debtTo amount, can be "transferred"
            let amount = (amountFrom.lte(debtTo.amount)) ? amountFrom : debtTo.amount

            // register this transfer in our debts:
            debtTo.amount = debtTo.amount.sub(amount)
            debtFrom.amount = debtFrom.amount.add(amount)

            // register this in the transfers list
            payInfos.transfers.push({
                firstFromId: userId,
                secondFromId: debtTo.fromId,
                toId: debtFrom.fromId,
                amount: amount
            })
        }

        // now, subtract these transfers from the payInfos
        for (let payInfo of payInfos.infos) {
            // find a transfer, if any, to recipient of this payment
            let debtTransfer = payInfos.transfers.find((dt) => dt.toId == payInfo.user.id)
            if (debtTransfer == null) continue
            payInfo.amount = payInfo.amount.sub(debtTransfer.amount)
        }

    }

    return new BackendResponse(payInfos, "Calculated Payment Info!")

}

export async function payDebtsToGroup(userId: number, groupId: number): Promise<BackendResponse> {
    let response = await getPayInfos(userId, groupId)
    if (!response.success) return new BackendResponse(null, "", "Failed")

    let payInfos: PayInfos = response.data!

    // transfer all debts
    for (let dt of payInfos.transfers) {
        void transferDebt(dt, groupId)
    }

    // add expense for the rest
    await prisma.expense.create({
        data: {
            paid_by_id: userId,
            group_id: groupId,
            description: "settling their debt",
            expense_shares: {
                create: payInfos.infos.map((info) => ({
                    user_id: info.user.id,
                    amount: info.amount
                }))
            }
        }
    })

    return new BackendResponse("", "Settled Debt", "")
}


async function getDebts(userId: number, groupId: number): Promise<Debt[]> {
    let debts = new Array<Debt>

    let group = prisma.group.findUnique({
        where: {
            id: groupId
        },
    })

    // @ts-ignore
    for (let member of await group.members()) {
        if (member.id == userId) continue
        // get all shares owed to you, by this member
        let sharesOwedByMember: Expense_Share[] = await prisma.expense_Share.findMany({
            where: {
                user_id: member.id,
                expense: {
                    is: {
                        group_id: groupId,
                        paid_by_id: userId
                    }
                }
            }
        })

        let amountOwedByMember = totalAmountForShares(sharesOwedByMember)

        let sharesOwedByUser: Expense_Share[] = await prisma.expense_Share.findMany({
            where: {
                user_id: userId,
                expense: {
                    is: {
                        group_id: groupId,
                        paid_by_id: member.id
                    }
                }
            }
        })

        let amountOwedByUser = totalAmountForShares(sharesOwedByUser)

        let amount = amountOwedByMember.sub(amountOwedByUser)
        debts.push({
            fromId: member.id,
            toId: userId,
            amount: amount
        })
    }

    return debts
}

async function transferDebt(transfer: DebtTransfer, groupId: number) {
    // pay the person they owe the debt to, and then have the person the debt is transferred to add an expense with the same amount
    // secondFromId should pay their debt to firstFromId
    // an expense is added, that secondFromId pays for, and firstFromId has the only share.

    await prisma.expense.create({
        data: {
            paid_by_id: transfer.secondFromId,
            group_id: groupId,
            description: "Debt transfer",
            hidden: true,
            expense_shares: {
                create: {
                    user_id: transfer.firstFromId,
                    amount: transfer.amount,
                }
            }
        }
    })

    await prisma.expense.create({
        data: {
            paid_by_id: transfer.firstFromId,
            group_id: groupId,
            description: "Debt transfer",
            hidden: true,
            expense_shares: {
                create: {
                    user_id: transfer.toId,
                    amount: transfer.amount,
                }
            }
        }
    })

    // now toId pays for an expense that secondFromId owes
    await prisma.expense.create({
        data: {
            paid_by_id: transfer.toId,
            group_id: groupId,
            description: "Debt transfer",
            hidden: true,
            expense_shares: {
                create: {
                    user_id: transfer.secondFromId,
                    amount: transfer.amount
                }
            }
        }
    })
}

function totalAmountForShares(shares: Expense_Share[]): Decimal {
    return shares.reduce<Decimal>((acc: Decimal, n: Expense_Share) => acc.add(n.amount), new Decimal(0))
}