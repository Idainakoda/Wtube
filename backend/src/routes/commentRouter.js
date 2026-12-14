import { Router } from "express";
import {
    addComment,
    deleteComment,
    getVideoComments,
    updateComment,
} from "../controllers/comment.controller.js"
import { verifyJWT, optionalVerifyJWT } from "../middlewares/auth.middleware.js"

const router = Router();
router.route("/:videoId").get(
    optionalVerifyJWT,
    getVideoComments
);
//protected routes
router.use(verifyJWT);

router.route("/:videoId").post(addComment);

router.route("/c/:commentId").delete(deleteComment).patch(updateComment);
export default router;