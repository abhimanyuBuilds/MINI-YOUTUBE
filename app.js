import app from "./index.js" 
import DataBase from "./database/database.connection.js"

const PORT = process.env.PORT || 8114
async function startServer(){
    try {
        await DataBase.connectDB();

        app.listen(PORT , () => {
            console.log(`🌐 Server is running on PORT: ${PORT} 🌐`)
        })
    } catch (error) {
        console.error("Failed to start server" ,error.message)
        process.exit(1)
    }
};

startServer()