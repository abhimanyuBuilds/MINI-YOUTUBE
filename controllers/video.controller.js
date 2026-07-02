import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import asynchandler from "../utils/async-handler.js";
import { Video } from "../models/video.model.js"
import mongoose, { isValidObjectId } from "mongoose"


/**
 * 
 * @route  /api/v1/videos   List all published videos (search, sort, paginate)
 */

const getUploadedVideos = asynchandler(async (req, res) => {
    const { 
        page = 1,
        limit = 10,
        search = "",
        sortBy = "createdAt",
        sortType = "desc"
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit)

    const skip = ( pageNumber - 1) * limitNumber;

    const filter = {
        isPublished: true
    }


    if ( search ) {
        filter.$or = [
            {
                title: {
                    $regex: search,
                    $options: "i"
                }
            },
            {
                description:{
                    $regex: search,
                    $options: "i"
                }
            }
        ];
    }

    const sort = {}

    sort[sortBy] = sortType === "asc" ? 1 : -1;

    const videos = await Video.find(filter)
        .populate("owner", "username avatar")
        .sort(sort)
        .skip(skip)
        .limit(limitNumber);

    const totalVideos = await Video.countDocuments(filter)
});


/**
 * 
 * @route  /api/v1/videos  Upload a new video (multipart: videoFile + thumbnail
 */

const PublishVideo = asynchandler(async (req, res) => {
});


/**
 *@GET
 *@route /api/v1/videos/:videoId  Get single video details (increments view count)
 */

const getVideoById = asynchandler(async (req, res) => {
    const { videoId } = req.params

    if (!isValidObjectId(videoId)) {
        throw new ApiError(404, "No video found with this videoId")
    };

    const video = await video.findByIdAndUpdate(
        videoId,
        {
            $inc: {
                views: 1
            }
        }
    )
        .populate("owner", "username avatar")

    if (!video) {
        throw new ApiError(404, "video not found")
    }


    return res
        .status(200)
        .json(new ApiResponse(200, { video }, "video fetched successfully"))
});

/**
 * @route  /api/v1/videos/:videoId    (Update title, description, or thumbnail)
 */


const updateVideo = asynchandler(async (req, res) => {
    //TODO: update video details like title, description, thumbnail

    const { videoId } = req.params

    if(!isValidObjectId(vidoeId)){
        throw new ApiError( 404 , "Video with this id not exists..")
    }

    const { title, description, thumbnail } = req.body

    if (!title) {
        throw new ApiError(400, "title is required")
    };
    if (!description) {
        throw new ApiError(400, "Description is required")
    };
    if (!thumbnail) {
        throw new ApiError(400, "thumbnail is required")
    };

    const updatedVideoDetails = await Video.findByIdAndUpdate(videoId, {
        $set: {
            title,
            description,
            thumbnail
        }
    },
        {
            $new: true
        }
    ).select("-views -duration -owner")

    return res
        .status(200)
        .json(new ApiResponse(200, { updatedVideoDetai }, "Video detail updated successfully"))

});


/**
 *@route /api/v1/videos/:videoId       Delete video (owner only, removes from Cloudinary)
 */


const deleteVideo = asynchandler(async (req, res) => {

});



/**
 * @route /api/v1/videos/toggle/publish/:videoId  Toggle isPublished true/false
 */

const toggelPublicStatus = asynchandler(async (req, res) => {

});




export {
    getUploadedVideos,
    PublishVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    toggelPublicStatus
}