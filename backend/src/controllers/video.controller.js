import { asyncHandler } from "../utils/asyncHandler.js";
import { apiErrors } from "../utils/apiErrors.js";
import { uploadOncloudinary, deletefromCloudinary } from "../utils/clodinary.js";
import { apiRes } from "../utils/apiResponse.js";
import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.model.js";
import { User } from "../models/user.model.js";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";
import { Playlist } from "../models/playlist.model.js";


const getVideoLikeStats = (currentUserId) => ({
    $lookup: {
        from: "likes",
        let: { targetVideoId: "$_id" },
        pipeline: [
            {
                $match: {
                    $expr: {
                        $eq: ["$video", "$$targetVideoId"]
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    likesCount: { $sum: 1 },
                    isLiked: {
                        $max: {
                            $cond: [
                                currentUserId
                                    ? { $eq: ["$likedBy", currentUserId] }
                                    : false,
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ],
        as: "likeStats"
    }
});

const getAllVideos = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 12,
        query,
        sortBy = "createdAt",
        sortType = "desc",
        userId
    } = req.query;

    const allowedSortFields = [
        "createdAt",
        "views",
        "duration",
        "title"
    ];

    const safeSortBy = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";

    const sortOrder = sortType === "asc" ? 1 : -1;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 12));

    const ownerViewingOwnVideos = req.query.includeUnpublished === "true" && userId && req.user?._id && String(userId) === String(req.user._id);
    const matchStage = ownerViewingOwnVideos ? {} : { isPublished: true };

    if (query?.trim()) {
        const safeQuery = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        matchStage.$or = [
            {
                title: {
                    $regex: safeQuery,
                    $options: "i"
                }
            },
            {
                description: {
                    $regex: safeQuery,
                    $options: "i"
                }
            }
        ];
    }

    if (userId && isValidObjectId(userId)) {
        matchStage.owner = new mongoose.Types.ObjectId(userId);
    }

    const pipeline = [
        {
            $match: matchStage
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner"
            }
        },
        {
            $unwind: "$owner"
        },
        getVideoLikeStats(
            req.user?._id
                ? new mongoose.Types.ObjectId(req.user._id)
                : null
        ),
        {
            $addFields: {
                likesCount: {
                    $ifNull: [
                        { $arrayElemAt: ["$likeStats.likesCount", 0] },
                        0
                    ]
                },
                isLiked: {
                    $gt: [
                        {
                            $ifNull: [
                                { $arrayElemAt: ["$likeStats.isLiked", 0] },
                                0
                            ]
                        },
                        0
                    ]
                }
            }
        },
        {
            $project: {
                title: 1,
                description: 1,
                videoFile: 1,
                thumbnail: 1,
                duration: 1,
                views: 1,
                isPublished: 1,
                createdAt: 1,
                likesCount: 1,
                isLiked: 1,
                owner: {
                    _id: "$owner._id",
                    username: "$owner.username",
                    fullName: "$owner.fullName",
                    avatar: "$owner.avatar"
                }
            }
        },
        {
            $sort: {
                [safeSortBy]: sortOrder
            }
        }
    ];

    const options = {
        page: currentPage,
        limit: pageLimit
    };

    const videos = await Video.aggregatePaginate(
        Video.aggregate(pipeline),
        options
    );

    return res.status(200).json(
        new apiRes(
            200,
            videos,
            "Videos fetched successfully"
        )
    );
});

const publishAVideo = asyncHandler(async (req, res) => {

    const { title, description } = req.body

    if (!title?.trim() || !description?.trim()) {
        throw new apiErrors(400, "Title and description are required");
    }

    const videoLocalPath = req.files?.videoFile?.[0].path;
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

    if (!videoLocalPath || !thumbnailLocalPath) {
        throw new apiErrors(400, "File not found")
    }

    const videoUpload = await uploadOncloudinary(videoLocalPath);
    const thumbnailUpload = await uploadOncloudinary(thumbnailLocalPath);

    if (!videoUpload) {
        if (thumbnailUpload?.url) await deletefromCloudinary(thumbnailUpload.url, "image");
        throw new apiErrors(400, "Video upload unsuccessful")
    }
    if (!thumbnailUpload) {
        if (videoUpload?.url) await deletefromCloudinary(videoUpload.url, "video");
        throw new apiErrors(400, "Thumbnail upload unsuccessful")
    }

    const video = await Video.create({
        title: title.trim(),
        description: description.trim(),
        videoFile: videoUpload.url,
        thumbnail: thumbnailUpload.url,
        duration: videoUpload.duration,
        owner: req.user._id
    })

    return res
        .status(200)
        .json(
            new apiRes(200, video, "Video file uploaded successfully")
        )

})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiErrors(400, "Invalid video ID");
    }

    const existingVideo = await Video.findById(videoId).select("owner isPublished");
    if (!existingVideo) throw new apiErrors(404, "Video not found");
    const isOwner = req.user?._id && String(existingVideo.owner) === String(req.user._id);
    if (!existingVideo.isPublished && !isOwner) throw new apiErrors(404, "Video not found");

    await Video.findByIdAndUpdate(videoId, { $inc: { views: 1 } });
    if (req.user?._id) {
        await User.findByIdAndUpdate(req.user._id, { $pull: { watchHistory: videoId } });
        await User.findByIdAndUpdate(req.user._id, { $push: { watchHistory: { $each: [videoId], $position: 0, $slice: 100 } } });
    }

    const video = await Video.aggregate(
        [{
            $match: {
                _id: new mongoose.Types.ObjectId(videoId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
            }
        },
        {
            $unwind: "$owner"
        },
        getVideoLikeStats(
            req.user?._id
                ? new mongoose.Types.ObjectId(req.user._id)
                : null
        ),
        {
            $addFields: {
                likesCount: {
                    $ifNull: [
                        { $arrayElemAt: ["$likeStats.likesCount", 0] },
                        0
                    ]
                },
                isLiked: {
                    $gt: [
                        {
                            $ifNull: [
                                { $arrayElemAt: ["$likeStats.isLiked", 0] },
                                0
                            ]
                        },
                        0
                    ]
                }
            }
        },
        {
            $project: {
                videoFile: 1,
                title: 1,
                description: 1,
                thumbnail: 1,
                duration: 1,
                views: 1,
                createdAt: 1,
                likesCount: 1,
                isLiked: 1,
                owner: {
                    _id: "$owner._id",
                    username: "$owner.username",
                    fullName: "$owner.fullName",
                    avatar: "$owner.avatar"
                }
            }
        }]
    );

    if (!video.length) {
        throw new apiErrors(404, "Video not found:(")
    }

    return res
        .status(200)
        .json(
            new apiRes(200, video[0], "Video fetched succesfully :)")
        )
})

const updateVideo = asyncHandler(async (req, res) => {

    const { videoId } = req.params;
    const { title, description } = req.body;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiErrors(400, "Invalid video ID");
    }

    // 1. Find the video
    const video = await Video.findById(videoId);

    if (!video) {
        throw new apiErrors(404, "Video not found");
    }

    // 2. Check ownership
    if (
        video.owner.toString() !==
        req.user._id.toString()
    ) {
        throw new apiErrors(
            403,
            "You are not allowed to update this video"
        );
    }

    // 3. Prepare fields to update
    const updateFields = {};

    if (title !== undefined) {
        if (!title.trim()) {
            throw new apiErrors(400, "Title cannot be empty");
        }

        updateFields.title = title.trim();
    }

    if (description !== undefined) {
        updateFields.description = description;
    }

    // 4. Upload thumbnail only if provided
    const thumbnailLocalPath = req.file?.path;

    let oldThumbnail;
    if (thumbnailLocalPath) {

        const thumbnailUpload = await uploadOncloudinary(
            thumbnailLocalPath
        );

        if (!thumbnailUpload) {
            throw new apiErrors(
                400,
                "Thumbnail upload unsuccessful"
            );
        }

        oldThumbnail = video.thumbnail;
        updateFields.thumbnail = thumbnailUpload.url;
    }

    // 5. Check whether anything was provided
    if (Object.keys(updateFields).length === 0) {
        throw new apiErrors(
            400,
            "Please provide something to update"
        );
    }

    // 6. Update video in MongoDB
    const videoDetailsUpdate = await Video.findByIdAndUpdate(
        videoId,
        {
            $set: updateFields
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (oldThumbnail) await deletefromCloudinary(oldThumbnail, "image");

    return res.status(200).json(
        new apiRes(
            200,
            videoDetailsUpdate,
            "Video details updated successfully"
        )
    );

});

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiErrors(400, "Invalid video ID");
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new apiErrors(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new apiErrors(403, "You are not allowded to delete the video")
    }

    await Promise.all([
        deletefromCloudinary(video.videoFile, "video"),
        deletefromCloudinary(video.thumbnail, "image"),
    ]);

    const comments = await Comment.find({ video: videoId }).select("_id");
    const commentIds = comments.map((comment) => comment._id);
    await Promise.all([
        Like.deleteMany({ $or: [{ video: videoId }, { comment: { $in: commentIds } }] }),
        Comment.deleteMany({ video: videoId }),
        Playlist.updateMany({ videos: videoId }, { $pull: { videos: videoId } }),
    ]);

    await Video.findByIdAndDelete(videoId)

    return res
        .status(200)
        .json(
            new apiRes(
                200,
                {},
                "Video deleted successfully"
            )
        )
})

const togglepublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiErrors(400, "Invalid video ID");
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new apiErrors(404, "Video not found")
    }

    if (video.owner.toString() !== req.user._id.toString()) {
        throw new apiErrors(403, "You are not allowed to change the publish status")
    }

    video.isPublished = !video.isPublished

    await video.save()

    return res
        .status(200)
        .json(
            new apiRes(
                200,
                {},
                "Video Publish Status complete"
            )
        )
})

export {
    getAllVideos,
    getVideoById,
    publishAVideo,
    updateVideo,
    deleteVideo,
    togglepublishStatus
}
