import mongoose ,{connect} from "mongoose"

class DataBase {
    constructor(){
        this.client = null ;
        this.db = null ; 
        this.isShuttingDown = false
    }
    async connectDB(){
        if(this.client){
            return this.db
        }
        try {
            await mongoose.connect(process.env.MONGODB_URI , {
                connectTimeoutMS: 10000,
                socketTimeoutMS: 45000 ,
                serverSelectionTimeoutMS: 5000 , 



                // check server status in every given period of time

                heartbeatFrequencyMS: 10000 ,
                maxPoolSize: 10 , 
                minPoolSize: 2
            })
            console.log("MongoDB connected Successfully ✅")
        } catch (error) {
            console.log("Connection Failed:", error.message)
            process.exit(1)
        }
    }
}

export default new DataBase()