# 🎥 Video Server

A complete Node.js backend server built with Express.js that streams videos from your local PC. Anyone can access the URL to browse and watch your video collection.

## 📋 Features

-   **Video Streaming**: Stream videos with range request support for smooth playback
-   **Video Library**: Browse all videos in your directory with a beautiful web interface
-   **File Metadata**: View file size, modification date, and other details
-   **Multiple Formats**: Supports MP4, AVI, MKV, MOV, WMV, FLV, WebM, M4V, MPEG, MPG
-   **Responsive Design**: Works on desktop and mobile devices
-   **Built-in Node.js APIs**: Uses only Node.js `fs` and `path` modules for file operations
-   **CORS Enabled**: Accessible from any origin

## 🚀 Quick Start

### Prerequisites

-   Node.js (v14 or higher)
-   npm (comes with Node.js)

### Installation

1. **Install dependencies**:

    ```bash
    npm install
    ```

2. **Start the server**:

    ```bash
    npm start
    ```

    Or for development with auto-reload:

    ```bash
    npm run dev
    ```

3. **Access the application**:
   Open your browser and go to: `http://localhost:3000`

## 📁 Configuration

### Environment Variables

The server is configured using environment variables in a `.env` file:

1. **Copy the example environment file**:

    ```bash
    cp .env.example .env
    ```

2. **Edit `.env` and set your configuration**:

    ```env
    # Server Configuration
    PORT=3000

    # Directory Configuration
    VIDEO_DIR=/path/to/your/media/directory

    # Supported File Extensions (comma-separated)
    VIDEO_EXTENSIONS=.mp4,.avi,.mkv,.mov,.wmv,.flv,.webm,.m4v,.mpeg,.mpg
    IMAGE_EXTENSIONS=.jpg,.jpeg,.png,.gif,.bmp,.webp,.svg
    DOCUMENT_EXTENSIONS=.pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx
    ```

### Configuration Options

-   **PORT**: The port number for the server (default: 3000)
-   **VIDEO_DIR**: Absolute path to your media directory
-   **VIDEO_EXTENSIONS**: Comma-separated list of supported video file extensions
-   **IMAGE_EXTENSIONS**: Comma-separated list of supported image file extensions
-   **DOCUMENT_EXTENSIONS**: Comma-separated list of supported document file extensions

### Cross-Platform Path Examples

**Linux:**

```env
VIDEO_DIR=/home/username/Videos
```

**macOS:**

```env
VIDEO_DIR=/Users/username/Movies
```

**Windows:**

```env
VIDEO_DIR=C:\Users\username\Videos
# or
VIDEO_DIR=C:/Users/username/Videos
```

> **Note:** The application automatically handles path separators for different operating systems using Node.js `path` module.

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

1. **Update `docker-compose.yml`** with your media directory path:

    ```yaml
    volumes:
        - /your/media/directory:/media:ro
    ```

2. **Build and run**:

    ```bash
    docker compose up -d
    ```

3. **Access the application**:
   Open your browser and go to: `http://localhost:3000`

### Using Docker CLI

1. **Build the image**:

    ```bash
    docker build -t video-server .
    ```

2. **Run the container**:

    ```bash
    docker run -d \
      -p 3000:3000 \
      -v /your/media/directory:/media:ro \
      -v $(pwd)/.env:/app/.env:ro \
      --name video-server \
      video-server
    ```

### Docker Environment Variables

For Docker deployment, set `VIDEO_DIR=/media` in your `.env` file, then mount your actual media directory to `/media` in the container.

### Docker Commands

```bash
# View logs
docker compose logs -f

# Stop the server
docker compose down

# Restart the server
docker compose restart

# Rebuild after code changes
docker compose up -d --build
```

## 🔌 API Endpoints

### Get Video List

```
GET /api/videos
```

Returns a list of all videos in the directory.

**Response:**

```json
{
    "videos": [
        {
            "name": "example.mp4",
            "path": "/api/video/example.mp4"
        }
    ],
    "count": 1
}
```

### Stream Video

```
GET /api/video/:filename
```

Stream a specific video file with range request support.

**Example:**

```
GET /api/video/example.mp4
```

### Get Video Info

```
GET /api/video-info/:filename
```

Get metadata about a specific video file.

**Response:**

```json
{
    "filename": "example.mp4",
    "size": 52428800,
    "sizeInMB": "50.00",
    "created": "2024-01-01T00:00:00.000Z",
    "modified": "2024-01-01T00:00:00.000Z"
}
```

## 🌐 Network Access

### Local Network Access

To allow others on your local network to access the server:

1. Find your local IP address:

    ```bash
    # Linux/Mac
    ip addr show
    # or
    hostname -I
    ```

2. Share this URL with others on your network:
    ```
    http://YOUR_LOCAL_IP:3000
    ```

### Public Access (Optional)

For internet access, you can use services like:

-   **ngrok**: `npx ngrok http 3000`
-   **localtunnel**: `npx localtunnel --port 3000`
-   Configure port forwarding on your router

## 🔒 Security Notes

-   The server includes path traversal protection
-   Only files within the configured `VIDEO_DIR` can be accessed
-   Consider adding authentication if exposing to the internet
-   Be mindful of copyright when sharing videos

## 🛠️ Technology Stack

-   **Backend**: Node.js, Express.js
-   **File Operations**: Node.js built-in `fs` and `path` modules
-   **Frontend**: Vanilla HTML, CSS, JavaScript
-   **Middleware**: CORS

## 📦 Project Structure

```
video-server/
├── server.js           # Main Express server with all routes
├── package.json        # Dependencies and scripts
├── public/
│   └── index.html     # Web interface for browsing/playing videos
└── README.md          # This file
```

## 🎬 Supported Video Formats

-   MP4 (.mp4)
-   AVI (.avi)
-   MKV (.mkv)
-   MOV (.mov)
-   WMV (.wmv)
-   FLV (.flv)
-   WebM (.webm)
-   M4V (.m4v)
-   MPEG (.mpeg, .mpg)

## 🐛 Troubleshooting

### Videos not showing up?

-   Check if the `VIDEO_DIR` path is correct
-   Ensure the directory contains supported video files
-   Verify file permissions (server needs read access)

### Cannot connect to server?

-   Ensure the server is running (`npm start`)
-   Check if port 3000 is available
-   Verify firewall settings for network access

### Video won't play?

-   Check if your browser supports the video codec
-   Try a different browser (Chrome/Firefox recommended)
-   Ensure the file is not corrupted

## 📝 License

ISC

## 👨‍💻 Author

Built with ❤️ using Node.js and Express.js
