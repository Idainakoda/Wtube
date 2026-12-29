import { v2 as cloudinary } from 'cloudinary';
import fs from "fs";

const cleanupLocalFile = (localFilePath, stage) => {
    if (!localFilePath) return;

    try {
        if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    } catch (cleanupError) {
        console.error(`[upload:${stage}:cleanup] Temporary-file cleanup failed`, {
            message: cleanupError?.message || String(cleanupError),
            stack: cleanupError?.stack,
        });
    }
};

const uploadOncloudinary = async function (localFilePath) {

    // Configuration
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET // Click 'View API Keys' above to copy your API secret
    });

    try {
        if (!localFilePath) return null
        const uploadResult = await cloudinary.uploader
            .upload(localFilePath, {
                resource_type: "auto",
                secure: true
            })
        cleanupLocalFile(localFilePath, "success");
        return uploadResult
    } catch (error) {
        console.error("[upload:cloudinary] Upload failed", {
            message: error?.message || String(error),
            stack: error?.stack,
        });
        cleanupLocalFile(localFilePath, "failure");
        return null;
    }
}

const deletefromCloudinary = async (fileUrl, resourceType = "video") => {
    try {
        const parts = fileUrl.split("/");

        const uploadIndex = parts.indexOf("upload");

        const publicIdWithExtension = parts
            .slice(uploadIndex + 2)
            .join("/");

        const publicId = publicIdWithExtension.substring(
            0,
            publicIdWithExtension.lastIndexOf(".")
        );

        const response = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType
        });

        return response;
    } catch (error) {
        console.log("Error deleting file from Cloudinary:", error);
        return null;
    }
};
export { uploadOncloudinary,deletefromCloudinary };
