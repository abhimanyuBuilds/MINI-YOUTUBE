import cloudinary from "../config/cloudinary.js"
import fs from "fs"


export const uploadOnCloudinary = async (localFilePath) => {

    try {
        if (!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        });
        console.log("File uploaded on cloudinary. File src:" + response.url)

        //Once the file is uploaded, we would like to delete it from our server
        fs.unlinkSync(localFilePath)

        return response;
    } catch (error) {
        fs.unlinkSync(localFilePath)
        return null
    }
};


export const deleteFromCloudinary = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId)
        console.log("File deleted from cloudinary")
    } catch (error) {
        console.log("Error while deleting from cloudinary:", error)
        return null
    }

};