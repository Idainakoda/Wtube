import { asyncHandler } from "../utils/asyncHandler.js";
import { apiErrors } from "../utils/apiErrors.js";
import { apiRes } from "../utils/apiResponse.js";
import mongoose from "mongoose";
import { Video } from "../models/video.model.js";
import { Comment } from "../models/comment.model.js";
import { Like } from "../models/like.model.js";

const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiErrors(400, "Invalid video ID");
    }

    const { page = 1, limit = 10 } = req.query

    const pipeline = [
        {
            $match: {
                video: new mongoose.Types.ObjectId(videoId),
                parentComment: null
            }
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
        {
            $lookup: {
                from: "likes",
                let: { targetCommentId: "$_id" },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$comment", "$$targetCommentId"]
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
                                        req.user?._id
                                            ? {
                                                $eq: [
                                                    "$likedBy",
                                                    new mongoose.Types.ObjectId(req.user._id)
                                                ]
                                            }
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
        },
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
                content: 1,
                likesCount: 1,
                isLiked: 1,
                owner: {
                    _id: "$owner._id",
                    username: "$owner.username",
                    fullName: "$owner.fullName",
                    avatar: "$owner.avatar"
                },
                createdAt: 1,
            }
        }
    ]

    const comments = await Comment.aggregatePaginate(
        Comment.aggregate(pipeline),
        {
            page: Number(page),
            limit: Number(limit)
        }
    )

    const parentIds = comments.docs.map((comment) => comment._id);
    const replies = parentIds.length
        ? await Comment.find({ video: videoId, parentComment: { $ne: null } })
            .populate("owner", "username fullName avatar")
            .sort({ createdAt: 1 })
            .lean()
        : [];
    const replyIds = replies.map((reply) => reply._id);
    const replyLikeStats = replyIds.length ? await Like.aggregate([
        { $match: { comment: { $in: replyIds } } },
        { $group: { _id: "$comment", likesCount: { $sum: 1 }, likedBy: { $addToSet: "$likedBy" } } },
    ]) : [];
    const replyLikeStatsById = new Map(replyLikeStats.map((stat) => [
        String(stat._id),
        { likesCount: stat.likesCount, isLiked: Boolean(req.user?._id && stat.likedBy.some((id) => String(id) === String(req.user._id))) },
    ]));
    const replyNodes = new Map(replies.map((reply) => [String(reply._id), {
        ...reply,
        ...(replyLikeStatsById.get(String(reply._id)) || { likesCount: 0, isLiked: false }),
        replies: [],
    }]));
    const roots = new Map(comments.docs.map((comment) => [String(comment._id), {
        ...comment,
        replies: [],
    }]));
    for (const reply of replies) {
        const node = replyNodes.get(String(reply._id));
        const parentId = String(reply.parentComment);
        const parent = replyNodes.get(parentId) || roots.get(parentId);
        if (parent) parent.replies.push(node);
    }
    comments.docs = [...roots.values()];

    return res
        .status(200)
        .json(
            new apiRes(
                200,
                comments,
                "Comments fetched successfully"
            )
        )
})

const addComment = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const { content, parentCommentId } = req.body
    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiErrors(400, "Invalid video ID");
    }
    if (!content || !content.trim()) {
        throw new apiErrors(400, "Comment cannot be empty");
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new apiErrors(404, "Video not found")
    }

    let parentComment = null;
    if (parentCommentId) {
        if (!mongoose.isValidObjectId(parentCommentId)) {
            throw new apiErrors(400, "Invalid parent comment ID");
        }
        parentComment = await Comment.findById(parentCommentId);
        if (!parentComment) {
            throw new apiErrors(404, "Parent comment not found");
        }
        if (parentComment.video.toString() !== videoId) {
            throw new apiErrors(400, "Parent comment belongs to a different video");
        }
    }

    const comment = await Comment.create({
        content: content.trim(),
        video: videoId,
        owner: req.user._id,
        parentComment: parentComment?._id || null
    })

    return res
        .status(201)
        .json(
            new apiRes(
                201,
                comment,
                "Comment added successfully"
            )
        )
})

const updateComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const { content } = req.body;
    if (!mongoose.isValidObjectId(commentId)) {
        throw new apiErrors(400, "Invalid comment ID");
    }
    if (!content || !content.trim()) {
        throw new apiErrors(400, "Comment cannot be empty");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new apiErrors(404, "Comment not found");
    }
    if (comment.owner.toString() !== req.user._id.toString()) {
        throw new apiErrors(
            403,
            "You are not allowed to update this comment"
        );
    }

    const updatedComment = await Comment.findByIdAndUpdate(
        commentId,
        {
            $set: {
                content: content.trim()
            }
        },
        {
            new: true
        }
    );

    return res
        .status(200)
        .json(
            new apiRes(
                200,
                updatedComment,
                "Comment updated successfully"
            )
        );
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!mongoose.isValidObjectId(commentId)) {
        throw new apiErrors(400, "Invalid comment ID");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new apiErrors(404, "Comment not found");
    }

    if (comment.owner.toString() !== req.user._id.toString()) {
        throw new apiErrors(
            403,
            "You are not allowed to delete this comment"
        );
    }

    await Comment.findByIdAndDelete(commentId);
    await Like.deleteMany({ comment: commentId });

    return res
        .status(200)
        .json(
            new apiRes(
                200,
                {},
                "Comment deleted successfully"
            )
        );
});

export {
    getVideoComments,
    addComment,
    updateComment,
    deleteComment
}
