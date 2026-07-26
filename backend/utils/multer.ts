import multer from "multer";

// Configure multer to store files in memory before processing/uploading to IPFS
const storage = multer.memoryStorage();

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB file size limit
  },
  fileFilter: (req, file, cb) => {
    // Optional: filter for specific file types (e.g., text, JSON)
    if (file.mimetype === "application/json" || file.mimetype === "text/plain") {
      cb(null, true);
    } else {
      cb(new Error("Only .json or .txt format allowed!"));
    }
  },
});
