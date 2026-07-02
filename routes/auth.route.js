import { Router } from "express";
import {
    registerUser, userLogin,
    refreshToken, logOutUser,
    verifyEmail, changeUserPassword, 
    getCurrentUsers , updateAccountDetail ,
    forgotPassword , deleteUserAccount
}
    from "../controllers/auth.controller.js"

import { upload } from "../middleware/multer.middleware.js"
import { verifyJWT } from "../middleware/auth.middleware.js"



const router = Router()

router.route("/register").post(upload.fields([
    {
        name: "avatar",
        maxCount: 1
    }, {
        name: "coverImage",
        maxCount: 1
    }

]),
    registerUser);


router.route("/Login").post(userLogin)



router.route("/logout").post(verifyJWT , logOutUser);

router.route("/refresh-token").post(refreshToken);

router.route("/verify-email").post(verifyJWT , verifyEmail);

router.route("/change-password").post(verifyJWT , changeUserPassword);

router.route("/update-account").patch(verifyJWT , updateAccountDetail);

router.route("/current-user").get(verifyJWT , getCurrentUsers);

router.route("/forgot-password").post(verifyJWT , forgotPassword)

router.route("/delete-account").delete(verifyJWT , deleteUserAccount)


/// Two remaining

export default router