import jwt from "jsonwebtoken"
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import  asynchandler  from "../utils/async-handler.js";

export const verifyJWT = asynchandler( async ( req , res) => {
    const token = 
        req.cookies?.accessToken || 
        req.header("Authorization")?.replace("Bearer","");

        if(!token){
            throw new ApiError( 401 , "Unauthorized access")
        };

        try {
            const decodeToken = jwt.verify(token , process.env.ACCESS_TOKEN_SECRET)
            const user = await User.findById(decodeToken._id).select(
                "-password -refreshToken -emailVerificationExpiry -emailVerificationToken  -email -isEmailVerified -role -createdAt -updatedAt -avatar -url -localPath -__v"
            );

            if(!user){
                throw new ApiError( 401 , "Invalid access token")
            }

            req.user = user
            next()
        } catch (error) {
            console.log("JWT ERROR" , error);
            throw new ApiError( 401 ,error.message )
        }
})