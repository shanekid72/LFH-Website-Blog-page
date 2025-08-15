const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve upload portal
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'upload.html'));
});

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/blog_images/');
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp and original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Check if file is an image
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Posts data file path
const postsFilePath = path.join(__dirname, 'posts.json');

// Authentication credentials (in production, use environment variables)
const AUTH_USER = process.env.AUTH_USER || 'marketing';
const AUTH_PASS = process.env.AUTH_PASS || 'lfh2025secure';

// Basic authentication middleware
function basicAuth(req, res, next) {
  const auth = req.headers.authorization;
  
  if (!auth || !auth.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Blog Upload"');
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  try {
    // Decode base64 credentials
    const [user, pass] = Buffer.from(auth.split(' ')[1], 'base64').toString().split(':');
    
    if (user === AUTH_USER && pass === AUTH_PASS) {
      return next();
    }
    
    res.set('WWW-Authenticate', 'Basic realm="Blog Upload"');
    res.status(401).json({ error: 'Invalid credentials' });
  } catch (error) {
    res.status(401).json({ error: 'Invalid authorization format' });
  }
}

// Load posts from JSON file
function loadPosts() {
  try {
    if (fs.existsSync(postsFilePath)) {
      const data = fs.readFileSync(postsFilePath, 'utf8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error loading posts:', error);
    return [];
  }
}

// Save posts to JSON file
function savePosts(posts) {
  try {
    fs.writeFileSync(postsFilePath, JSON.stringify(posts, null, 2));
  } catch (error) {
    console.error('Error saving posts:', error);
    throw error;
  }
}

// API Routes

// GET all posts (public endpoint)
app.get('/api/posts', (req, res) => {
  try {
    const posts = loadPosts();
    // Sort by ID descending to show newest first
    const sortedPosts = posts.sort((a, b) => b.id - a.id);
    res.json(sortedPosts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// GET single post by ID (public endpoint)
app.get('/api/posts/:id', (req, res) => {
  try {
    const posts = loadPosts();
    const post = posts.find(p => p.id === parseInt(req.params.id));
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    res.json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// POST new blog post with image upload (protected endpoint)
app.post('/api/posts', basicAuth, upload.single('image'), (req, res) => {
  try {
    // Validate required fields
    if (!req.file) {
      return res.status(400).json({ error: 'Image is required' });
    }
    
    if (!req.body.description || req.body.description.trim() === '') {
      return res.status(400).json({ error: 'Description is required' });
    }

    const posts = loadPosts();
    
    // Generate new ID
    const newId = posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1;
    
    // Create new post object
    const newPost = {
      id: newId,
      title: req.body.title?.trim() || generateTitleFromDescription(req.body.description),
      image: `/uploads/blog_images/${req.file.filename}`,
      description: req.body.description.trim(),
      url: req.body.url?.trim() || '',
      author: req.body.author?.trim() || 'Admin',
      date: new Date().toISOString(),
      tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : [],
      created: new Date().toISOString(),
      updated: new Date().toISOString()
    };

    // Add to posts array
    posts.push(newPost);
    
    // Save to file
    savePosts(posts);

    console.log(`New blog post created: ID ${newPost.id}, Title: "${newPost.title}"`);
    
    res.status(201).json({ 
      message: 'Post created successfully', 
      post: newPost 
    });
    
  } catch (error) {
    console.error('Error creating post:', error);
    
    // Clean up uploaded file if post creation failed
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error cleaning up file:', unlinkError);
      }
    }
    
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// DELETE post by ID (protected endpoint)
app.delete('/api/posts/:id', basicAuth, (req, res) => {
  try {
    const posts = loadPosts();
    const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
    
    if (postIndex === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const deletedPost = posts[postIndex];
    
    // Delete the image file
    if (deletedPost.image) {
      const imagePath = path.join(__dirname, deletedPost.image);
      if (fs.existsSync(imagePath)) {
        try {
          fs.unlinkSync(imagePath);
        } catch (error) {
          console.error('Error deleting image file:', error);
        }
      }
    }
    
    // Remove from array
    posts.splice(postIndex, 1);
    
    // Save updated posts
    savePosts(posts);
    
    console.log(`Blog post deleted: ID ${deletedPost.id}`);
    
    res.json({ message: 'Post deleted successfully' });
    
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Helper function to generate title from description
function generateTitleFromDescription(description) {
  // Take first 8 words or 50 characters, whichever is shorter
  const words = description.split(' ').slice(0, 8).join(' ');
  return words.length > 50 ? words.substring(0, 47) + '...' : words;
}

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
    }
  }
  
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 LFH Blog Management Server running on http://localhost:${PORT}`);
  console.log(`📂 Upload directory: ${path.join(__dirname, 'uploads/blog_images')}`);
  console.log(`🔐 Authentication: ${AUTH_USER}:${AUTH_PASS}`);
  console.log('📋 Available endpoints:');
  console.log('   GET  /api/posts       - Get all posts');
  console.log('   GET  /api/posts/:id   - Get single post');
  console.log('   POST /api/posts       - Create new post (auth required)');
  console.log('   DELETE /api/posts/:id - Delete post (auth required)');
  console.log('   GET  /api/health      - Health check');
});

module.exports = app;
