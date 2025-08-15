# 📝 LFH Blog Management System

A complete blog management solution with secure upload functionality and API-first architecture designed for future React integration.

## 🌟 Features

- **Secure Upload Portal**: Marketing team can easily upload blog posts with images
- **API-First Design**: RESTful endpoints ready for React integration
- **Dynamic Blog Display**: Existing HTML blog page now fetches content dynamically
- **Authentication**: Basic authentication protects upload functionality
- **File Management**: Automatic image handling with validation
- **Responsive Design**: Modern, mobile-friendly interface
- **Auto-refresh**: Blog display updates automatically

## 🏗️ Project Structure

```
LFH Blog page/
├── backend/                 # Node.js/Express API server
│   ├── server.js           # Main server file
│   ├── upload.html         # Marketing upload portal
│   ├── posts.json          # Blog posts data storage
│   ├── uploads/            # Uploaded images directory
│   │   └── blog_images/    # Blog post images
│   ├── package.json        # Node.js dependencies
│   └── node_modules/       # Dependencies
├── html/                   # Frontend files
│   ├── blog.html          # Dynamic blog display page
│   ├── blog-detail.html   # Blog post detail page
│   ├── index.html         # Main photography site
│   └── assets/            # CSS, JS, images
└── documentation/         # Project documentation
```

## 🚀 Quick Start

### 1. Start the Backend Server

```bash
cd backend
npm install
npm start
```

The server will start on `http://localhost:3000`

### 2. Access the Upload Portal

Navigate to: `http://localhost:3000/admin`

**Default Credentials:**
- Username: `marketing`
- Password: `lfh2025secure`

### 3. View Blog Posts

Open `html/blog.html` in your browser or integrate it with your main site.

## 📱 Marketing Team Guide

### Uploading a New Blog Post

1. **Access Upload Portal**: Go to `http://localhost:3000/admin`
2. **Login**: Use the provided credentials
3. **Fill Form**:
   - **Title**: Optional (auto-generated from description if empty)
   - **Image**: Required (JPG, PNG, GIF - Max 5MB)
   - **Description**: Required (main blog content)
   - **Original URL**: Optional (link to source if reposting)
   - **Author**: Optional (defaults to "Admin")
   - **Tags**: Optional (separate with commas)
4. **Upload**: Click "🚀 Upload Post"
5. **Verify**: Check the "Recent Posts" section to confirm upload

### Managing Posts

- **View Recent Posts**: Scroll down to see the latest 5 posts
- **Delete Posts**: Click the "🗑️ Delete" button next to any post
- **Edit Posts**: Currently not supported (delete and re-upload)

### Tips for Best Results

- **Images**: Use high-quality images (recommended: 800x600px or larger)
- **Descriptions**: Write 200-500 characters for optimal display
- **Tags**: Use relevant keywords like "architecture", "design", "trends"
- **URLs**: Include original source links for attribution when reposting

## 🔗 API Documentation

### Base URL
- **Development**: `http://localhost:3000`
- **Production**: Configure according to your hosting setup

### Endpoints

#### GET /api/posts
Retrieve all blog posts.

**Response:**
```json
[
  {
    "id": 1,
    "title": "Sample Blog Post",
    "image": "/uploads/blog_images/image-1234567890.jpg",
    "description": "This is a sample blog post description...",
    "url": "https://example.com/original-post",
    "author": "Admin",
    "date": "2025-01-15T10:30:00Z",
    "tags": ["architecture", "design"],
    "created": "2025-01-15T10:30:00Z",
    "updated": "2025-01-15T10:30:00Z"
  }
]
```

#### GET /api/posts/:id
Retrieve a specific blog post by ID.

**Response:**
```json
{
  "id": 1,
  "title": "Sample Blog Post",
  "image": "/uploads/blog_images/image-1234567890.jpg",
  "description": "Full blog post content...",
  "url": "https://example.com/original-post",
  "author": "Admin",
  "date": "2025-01-15T10:30:00Z",
  "tags": ["architecture", "design"],
  "created": "2025-01-15T10:30:00Z",
  "updated": "2025-01-15T10:30:00Z"
}
```

#### POST /api/posts
Create a new blog post. **Requires Authentication**.

**Headers:**
```
Authorization: Basic base64(username:password)
Content-Type: multipart/form-data
```

**Body (form-data):**
- `image` (file): Required image file
- `title` (string): Optional post title
- `description` (string): Required post description
- `url` (string): Optional original content URL
- `author` (string): Optional author name
- `tags` (string): Optional comma-separated tags

**Response:**
```json
{
  "message": "Post created successfully",
  "post": {
    "id": 2,
    "title": "New Post Title",
    "image": "/uploads/blog_images/image-1234567891.jpg",
    "description": "New post description...",
    "url": "",
    "author": "Marketing Team",
    "date": "2025-01-15T11:00:00Z",
    "tags": ["new", "content"],
    "created": "2025-01-15T11:00:00Z",
    "updated": "2025-01-15T11:00:00Z"
  }
}
```

#### DELETE /api/posts/:id
Delete a blog post by ID. **Requires Authentication**.

**Headers:**
```
Authorization: Basic base64(username:password)
```

**Response:**
```json
{
  "message": "Post deleted successfully"
}
```

#### GET /api/health
Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-01-15T12:00:00Z",
  "version": "1.0.0"
}
```

## ⚛️ React Integration Guide

### Overview
The backend API is designed to seamlessly integrate with your future React main website. No backend changes are required.

### React Component Example

```jsx
import React, { useEffect, useState } from 'react';

function BlogList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/posts')
      .then(res => res.json())
      .then(data => {
        setPosts(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching posts:', error);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading posts...</div>;

  return (
    <div className="blog-list">
      {posts.map(post => (
        <article key={post.id} className="blog-post">
          {post.image && (
            <img 
              src={post.image} 
              alt={post.title} 
              className="post-image"
            />
          )}
          <h2>{post.title || 'Untitled Post'}</h2>
          <div className="meta">
            <span>By {post.author || 'Admin'}</span>
            <span>{new Date(post.date).toLocaleDateString()}</span>
          </div>
          <p>{post.description}</p>
          {post.url && (
            <a href={post.url} target="_blank" rel="noopener noreferrer">
              Read Original
            </a>
          )}
          <div className="tags">
            {post.tags?.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export default BlogList;
```

### Integration Steps

1. **Keep Backend Running**: The same backend serves both HTML and React
2. **Update API Base URL**: Configure for your production environment
3. **Use Same Endpoints**: All endpoints work identically with React
4. **Handle Authentication**: Implement login for React admin features
5. **Styling**: Adapt the post structure to your React design system

## 🛠️ Technical Details

### Backend Stack
- **Node.js**: Runtime environment
- **Express**: Web framework
- **Multer**: File upload handling
- **CORS**: Cross-origin resource sharing
- **Basic Auth**: Simple authentication

### Frontend Features
- **Dynamic Loading**: Posts fetched via API
- **Pagination**: 3 posts per page
- **Auto-refresh**: Updates every 30 seconds
- **Error Handling**: Graceful loading states
- **Responsive Design**: Mobile-friendly interface

### File Storage
- **Location**: `/backend/uploads/blog_images/`
- **Naming**: Timestamp-based unique filenames
- **Validation**: Image type and size checking (5MB max)
- **Cleanup**: Automatic file deletion when posts are removed

### Data Storage
- **Format**: JSON file (`posts.json`)
- **Structure**: Array of post objects
- **Backup**: Manual file backup recommended
- **Scalability**: Can be migrated to database when needed

## 🔧 Configuration

### Environment Variables
Set these in production:

```bash
PORT=3000
AUTH_USER=marketing
AUTH_PASS=your_secure_password
```

### Authentication Update
To change login credentials, update these variables in `server.js`:

```javascript
const AUTH_USER = process.env.AUTH_USER || 'marketing';
const AUTH_PASS = process.env.AUTH_PASS || 'lfh2025secure';
```

### File Upload Limits
Modify in `server.js`:

```javascript
limits: {
  fileSize: 5 * 1024 * 1024 // 5MB limit
}
```

## 🚀 Deployment

### Self-Hosting Setup

1. **Server Requirements**:
   - Node.js 14+ 
   - 2GB RAM minimum
   - File storage space

2. **Installation**:
   ```bash
   git clone [your-repo]
   cd LFH Blog page/backend
   npm install --production
   ```

3. **Environment Setup**:
   ```bash
   export PORT=3000
   export AUTH_USER=marketing
   export AUTH_PASS=your_secure_password
   ```

4. **Start Server**:
   ```bash
   npm start
   ```

5. **Process Management** (recommended):
   ```bash
   npm install -g pm2
   pm2 start server.js --name "lfh-blog"
   pm2 startup
   pm2 save
   ```

### Nginx Configuration (optional)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Serve static HTML files
    location / {
        root /path/to/LFH Blog page/html;
        try_files $uri $uri/ =404;
    }

    # Proxy API requests to Node.js
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Serve uploaded images
    location /uploads/ {
        proxy_pass http://localhost:3000;
    }

    # Admin portal
    location /admin {
        proxy_pass http://localhost:3000;
    }
}
```

## 🔐 Security Considerations

- **Basic Authentication**: Consider upgrading to JWT for production
- **File Validation**: Only images are accepted, but consider additional scanning
- **Rate Limiting**: Implement to prevent abuse
- **HTTPS**: Use SSL certificates in production
- **Backup Strategy**: Regular backup of `posts.json` and uploaded images

## 🐛 Troubleshooting

### Common Issues

**Server won't start:**
- Check if port 3000 is available
- Verify Node.js installation
- Check for syntax errors in server.js

**Images not displaying:**
- Verify upload permissions on `/uploads` directory
- Check file path in posts.json
- Ensure images are properly uploaded

**Authentication failing:**
- Verify credentials match server configuration
- Check if basic auth headers are properly formatted
- Clear browser auth cache

**Blog not loading posts:**
- Check API endpoint accessibility
- Verify CORS configuration
- Check browser console for errors

## 📞 Support

For technical issues or questions:
1. Check the troubleshooting section above
2. Review server logs for error messages
3. Verify all dependencies are installed correctly
4. Test API endpoints individually

## 🎯 Future Enhancements

- **Database Integration**: PostgreSQL or MongoDB
- **User Management**: Multi-user authentication
- **Image Optimization**: Automatic resizing and compression
- **Search Functionality**: Full-text search across posts
- **Categories**: Organized content categorization
- **Comment System**: Reader engagement features
- **Analytics**: Post view tracking
- **SEO Optimization**: Meta tags and structured data

---

*This documentation covers the complete LFH Blog Management System. The system is production-ready and designed for easy maintenance and future expansion.*
