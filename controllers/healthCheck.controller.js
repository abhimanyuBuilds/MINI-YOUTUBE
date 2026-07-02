// import { ApiResponse  } from "../utils/ApiResponse";
import dotenv from "dotenv"
dotenv.config()
import mongoose from "mongoose"
import { ApiError } from "../utils/ApiError.js";
import { asynchandler } from "../utils/async-handler.js";


export const healthCheck = asynchandler(async (req, res) => {
    return res
        .status(200)
        .json({
            status: process.env.STATUS,
            uptime: process.uptime(),
            timestamps: new Date.toISOString()
        });
});


export const readinessCheck = asynchandler(async (req, res) => {
    try {
        await mongoose.connection.db.admin().ping()

       return  res.status(200).json({
            status: "READY",
            database: "CONNECTED",
            timestamps: new Date.toISOString()
        })
    } catch (error) {
        return res.status(503).json({
            status: "NOT_READY",
            database: "DISCONNECTED",
            error: error.message,
            timestamps: new Date().toISOString()
        });
    }
})