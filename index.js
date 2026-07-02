import dotenv from "dotenv"
dotenv.config()
import express, { urlencoded } from "express"
import logger from "./utils/logger.js"
import morgan from "morgan";
import cors from "cors"

const PORT = process.env.PORT || 8111

const app = express()


app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true , limit: "16kb"}))
app.use(express.static("public"))
// console.log(process.env.CORS_ORIGIN)

app.use(
    cors({
        origin: process.env.CORS_ORIGIN,
        credentials: true
    })
);


const morganFormat = ":method :url :status :response-timems";

app.use(morgan(morganFormat, {
    stream: {
        write: (message) => {
            const logObject = {
                method: message.split(" ")[0],
                url: message.split(" ")[1],
                status: message.split(" ")[2],
                responseTime: message.split(" ")[3],
            };
            logger.info(JSON.stringify(logObject))
        },
    },
})
);


export default app

// logger.info("This line can be add in any api where their u want to see the logger just paste it their it will give output like {Info: A message which u will be send}"); 






