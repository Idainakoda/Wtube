export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
export const UPLOAD_SIZE_LIMIT_MESSAGE = "Files must be 10 MB or smaller.";

export const isUploadFileWithinLimit = (file) =>
  !file || file.size <= MAX_UPLOAD_SIZE_BYTES;
