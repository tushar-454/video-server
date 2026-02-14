require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();

// Configuration from environment variables
const PORT = process.env.PORT || 3000;
const VIDEO_DIR = process.env.VIDEO_DIR || "";

// File extensions from environment variables
const VIDEO_EXTENSIONS = process.env.VIDEO_EXTENSIONS
    ? process.env.VIDEO_EXTENSIONS.split(",").map((ext) => ext.trim())
    : [
          ".mp4",
          ".avi",
          ".mkv",
          ".mov",
          ".wmv",
          ".flv",
          ".webm",
          ".m4v",
          ".mpeg",
          ".mpg",
      ];

const IMAGE_EXTENSIONS = process.env.IMAGE_EXTENSIONS
    ? process.env.IMAGE_EXTENSIONS.split(",").map((ext) => ext.trim())
    : [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".svg"];

const DOCUMENT_EXTENSIONS = process.env.DOCUMENT_EXTENSIONS
    ? process.env.DOCUMENT_EXTENSIONS.split(",").map((ext) => ext.trim())
    : [".pdf", ".doc", ".docx", ".txt", ".xls", ".xlsx", ".ppt", ".pptx"];

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files (for the HTML frontend)
app.use(express.static("public"));

// Helper function to recursively find all video files
function findVideosRecursively(dir, videoExtensions, baseDir = dir) {
    let results = [];

    try {
        const files = fs.readdirSync(dir);

        for (const file of files) {
            const filePath = path.join(dir, file);
            const stat = fs.statSync(filePath);

            if (stat.isDirectory()) {
                // Recursively search subdirectories
                results = results.concat(
                    findVideosRecursively(filePath, videoExtensions, baseDir)
                );
            } else {
                const ext = path.extname(file).toLowerCase();
                if (videoExtensions.includes(ext)) {
                    // Get relative path from base directory
                    const relativePath = path.relative(baseDir, filePath);
                    results.push(relativePath);
                }
            }
        }
    } catch (err) {
        console.error(`Error reading directory ${dir}:`, err);
    }

    return results;
}

// Root route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Get list of videos and folders in a specific directory
app.get("/api/browse", (req, res) => {
    try {
        const folder = req.query.folder || "";
        const targetDir = path.join(VIDEO_DIR, folder);

        // Security check: ensure the path is within VIDEO_DIR
        const normalizedPath = path.normalize(targetDir);
        const normalizedBaseDir = path.normalize(VIDEO_DIR);
        if (!normalizedPath.startsWith(normalizedBaseDir)) {
            return res.status(403).json({ error: "Access denied" });
        }

        // Check if directory exists
        if (!fs.existsSync(targetDir)) {
            return res.status(404).json({ error: "Directory not found" });
        }

        const items = fs.readdirSync(targetDir);
        const folders = [];
        const videos = [];
        const images = [];
        const documents = [];

        for (const item of items) {
            const itemPath = path.join(targetDir, item);
            const stat = fs.statSync(itemPath);
            const relativePath = path.join(folder, item);

            if (stat.isDirectory()) {
                folders.push({
                    name: item,
                    path: relativePath,
                    type: "folder",
                });
            } else {
                const ext = path.extname(item).toLowerCase();
                if (VIDEO_EXTENSIONS.includes(ext)) {
                    videos.push({
                        name: item,
                        path: `/api/video/${encodeURIComponent(relativePath)}`,
                        relativePath: relativePath,
                        type: "video",
                    });
                } else if (IMAGE_EXTENSIONS.includes(ext)) {
                    images.push({
                        name: item,
                        path: `/api/file/${encodeURIComponent(relativePath)}`,
                        relativePath: relativePath,
                        type: "image",
                    });
                } else if (DOCUMENT_EXTENSIONS.includes(ext)) {
                    documents.push({
                        name: item,
                        path: `/api/file/${encodeURIComponent(relativePath)}`,
                        relativePath: relativePath,
                        type: "document",
                        extension: ext,
                    });
                }
            }
        }

        res.json({
            currentFolder: folder,
            folders: folders,
            videos: videos,
            images: images,
            documents: documents,
            totalItems:
                folders.length +
                videos.length +
                images.length +
                documents.length,
        });
    } catch (err) {
        console.error("Error reading directory:", err);
        return res.status(500).json({ error: "Unable to read directory" });
    }
});

// Get list of all videos (kept for backward compatibility)
app.get("/api/videos", (req, res) => {
    try {
        const videoFiles = findVideosRecursively(VIDEO_DIR, VIDEO_EXTENSIONS);

        const videos = videoFiles.map((file) => ({
            name: file,
            path: `/api/video/${encodeURIComponent(file)}`,
        }));

        res.json({ videos, count: videos.length });
    } catch (err) {
        console.error("Error reading video directory:", err);
        return res
            .status(500)
            .json({ error: "Unable to read video directory" });
    }
});

// Serve any file (images, documents, etc.)
app.get("/api/file/:filename(*)", (req, res) => {
    const filename = decodeURIComponent(req.params.filename);
    const filePath = path.join(VIDEO_DIR, filename);

    // Security check: ensure the path is within VIDEO_DIR
    const normalizedPath = path.normalize(filePath);
    const normalizedBaseDir = path.normalize(VIDEO_DIR);
    if (!normalizedPath.startsWith(normalizedBaseDir)) {
        return res.status(403).json({ error: "Access denied" });
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "File not found" });
    }

    // Send the file
    res.sendFile(filePath);
});

// Stream video with range request support
app.get("/api/video/:filename(*)", (req, res) => {
    const filename = decodeURIComponent(req.params.filename);
    const videoPath = path.join(VIDEO_DIR, filename);

    // Security check: ensure the path is within VIDEO_DIR
    const normalizedPath = path.normalize(videoPath);
    const normalizedBaseDir = path.normalize(VIDEO_DIR);
    if (!normalizedPath.startsWith(normalizedBaseDir)) {
        return res.status(403).json({ error: "Access denied" });
    }

    // Check if file exists
    fs.stat(videoPath, (err, stats) => {
        if (err) {
            console.error("Error accessing video file:", err);
            return res.status(404).json({ error: "Video not found" });
        }

        const fileSize = stats.size;
        const range = req.headers.range;

        if (range) {
            // Parse range header
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = end - start + 1;

            // Create read stream for the requested range
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                "Content-Range": `bytes ${start}-${end}/${fileSize}`,
                "Accept-Ranges": "bytes",
                "Content-Length": chunksize,
                "Content-Type": "video/mp4",
            };

            res.writeHead(206, head);
            file.pipe(res);
        } else {
            // No range requested, send entire file
            const head = {
                "Content-Length": fileSize,
                "Content-Type": "video/mp4",
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    });
});

// Get video metadata
app.get("/api/video-info/:filename(*)", (req, res) => {
    const filename = decodeURIComponent(req.params.filename);
    const videoPath = path.join(VIDEO_DIR, filename);
    // Security check
    const normalizedPath = path.normalize(videoPath);
    const normalizedBaseDir = path.normalize(VIDEO_DIR);
    if (!normalizedPath.startsWith(normalizedBaseDir)) {
        return res.status(403).json({ error: "Access denied" });
    }

    fs.stat(videoPath, (err, stats) => {
        if (err) {
            return res.status(404).json({ error: "Video not found" });
        }

        res.json({
            filename: filename,
            size: stats.size,
            sizeInMB: (stats.size / (1024 * 1024)).toFixed(2),
            created: stats.birthtime,
            modified: stats.mtime,
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🎥 Video Server is running on http://localhost:${PORT}`);
    console.log(`📁 Serving videos from: ${VIDEO_DIR}`);

    // Check if video directory exists
    if (!fs.existsSync(VIDEO_DIR)) {
        console.warn(
            `⚠️  Warning: Video directory does not exist: ${VIDEO_DIR}`
        );
    }
});
