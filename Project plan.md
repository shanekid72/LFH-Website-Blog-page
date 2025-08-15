Project Plan: Blog Management, Display, & Future Main Website Integration
1. Project Objectives
Provide a secure, easy-to-use system for the marketing team to upload new blog posts (image, description, optional URL).

Display blog posts on the existing blog HTML page.

Architect the backend and API so it will seamlessly integrate with the future main company website (planned in React).

Keep the current solution simple, flexible, and self-hosted, with future-proofing as a core focus.

2. System & Data Architecture
A. Blog Management Layer (Now)
Standalone backend (Node.js/Express or Flask) manages image storage and a structured JSON (or simple DB).

Blog Upload UI for marketing—simple, secure, and function-focused.

B. Blog Display Layer (Now)
Existing static HTML blog page fetches and displays post JSON data using JavaScript.

C. Future Main Website (React, Later)
React frontend will consume the same backend API as the current blog display.

No need to change backend logic—only the frontend will change.

All data/assets remain in consistent structure for seamless transition.

3. Implementation Plan (Step-by-Step)
Step 1: Analyze Existing Blog Structure
Confirm current data source and component structure for blog display (done).

Document the post data schema for alignment across all layers.

Step 2: Define Data Contract for Posts
Finalize JSON structure that both the HTML (now) and React (future) frontends will consume.

Agree on fields: image, description, url, and any metadata (date, author etc. if desired).

Step 3: Build API-First Backend
Create RESTful API endpoints:

POST /api/posts (create new post: upload image, store description/URL)

GET /api/posts (fetch all posts as JSON array)

Store images/server files in a reusable folder structure.

Design for stateless calls, to enable React or any frontend to consume it.

Step 4: Develop Upload/Management Portal
Slim, secure HTML/CSS/JS page (protected with login).

Form fields as outlined.

Submits data to backend API.

Successful upload confirms to user and resets form.

Step 5: Amend Existing Blog Display Page
Modify JS in blog HTML to fetch posts from /api/posts (live API), not static JSON.

Render each post from the API (match current style/layout).

Step 6: Authentication/Security
Restrict upload UI and API endpoints with basic authentication (upgradeable later if required).

Use environment variables or a config file for credentials.

Step 7: Documentation & Training
Write instructions for marketing on uploading posts.

Document backend API contract for developer hand-off to React team.

Step 8: Test and Deploy
Perform end-to-end testing (upload, display, error cases, auth).

Deploy to self-hosted infrastructure with secure file storage.

Set up backups for post data and images.

Step 9: Prepare for React Main Site Integration
Ensure all new blog features/data (e.g., banners, videos, or metadata) are exposed via the /api/posts endpoint.

Maintain strong separation of display logic and backend logic—do not “bake in” frontend-specific code in the backend.

Document all endpoints and example API responses for future React developer use.

4. Diagram: System Overview

[Upload Portal (HTML/JS)]                   [Future: React Main Site]
          |                                          |
    [Authenticated API Calls]                [API Calls to /api/posts]
          |                                          |
      [Backend Server: Image Uploads + Blog Post JSON/Data]
          |
    [Serve images, JSON, API]
          |
     [Blog Display Page (HTML/JS)]

6. Key Principles for LLM & Dev Team
API-first: All post data is accessible via clean, documented API.

Separation of Concerns: No coupling between backend logic and the frontend display—React frontend will only need to “plug in” later.

Document Everything: All API, data, and integration points clearly documented for your future website team.

1. Example Blog Post Data Structure (JSON)
[
  {
    "id": 1,
    "image": "uploads/blog_images/post1.jpg",
    "description": "This is the first blog post description.",
    "url": "https://original-source.com/post1"
  },
  {
    "id": 2,
    "image": "uploads/blog_images/post2.jpg",
    "description": "Another post description here.",
    "url": ""
  }
]

2. Backend API Example (Node.js with Express)
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// Configure multer for image uploads
const upload = multer({ dest: 'uploads/blog_images/' });

// Simple in-memory post store (replace with JSON file or DB)
const postsFilePath = path.join(__dirname, 'posts.json');

// Load posts from JSON file
function loadPosts() {
  try {
    const data = fs.readFileSync(postsFilePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save posts to JSON file
function savePosts(posts) {
  fs.writeFileSync(postsFilePath, JSON.stringify(posts, null, 2));
}

// GET all posts
app.get('/api/posts', (req, res) => {
  const posts = loadPosts();
  res.json(posts);
});

// POST new blog post with image upload
app.post('/api/posts', upload.single('image'), (req, res) => {
  if (!req.file || !req.body.description) {
    return res.status(400).json({ error: 'Image and description are required.' });
  }

  const posts = loadPosts();

  const newPost = {
    id: posts.length + 1,
    image: path.join('uploads/blog_images', req.file.filename),
    description: req.body.description,
    url: req.body.url || ''
  };

  posts.push(newPost);
  savePosts(posts);

  res.status(201).json({ message: 'Post created successfully', post: newPost });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

3. Upload Form HTML (Simple, Protected Page Example)
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Blog Upload</title>
</head>
<body>
<h1>Upload New Blog Post</h1>
<form id="uploadForm" enctype="multipart/form-data">
  <label for="image">Select Image (required):</label><br/>
  <input type="file" id="image" name="image" accept="image/*" required /><br/><br/>

  <label for="description">Description (required):</label><br/>
  <textarea id="description" name="description" rows="4" cols="50" required></textarea><br/><br/>

  <label for="url">Original Content URL (optional):</label><br/>
  <input type="url" id="url" name="url" /><br/><br/>

  <button type="submit">Upload Post</button>
</form>

<div id="result"></div>

<script>
  const form = document.getElementById('uploadForm');
  const resultDiv = document.getElementById('result');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    resultDiv.textContent = '';

    const formData = new FormData(form);

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        resultDiv.textContent = 'Upload successful!';
        form.reset();
      } else {
        resultDiv.textContent = 'Error: ' + (data.error || 'Unknown error');
      }
    } catch (err) {
      resultDiv.textContent = 'Upload failed: ' + err.message;
    }
  });
</script>
</body>
</html>

4. Notes:
The backend saves uploaded images under uploads/blog_images/ and stores post metadata in posts.json file.

The frontend form submits a multipart/form-data POST request with image + text data.

In production, you should add authentication middleware on the backend and protect the upload page.

The existing blog page can be updated to fetch /api/posts and render post data dynamically via JavaScript.

For future React integration, the backend API remains the same, ensuring seamless data consumption.


1. Securing the Upload Page and API (Sample Logic)
Add simple password protection so only your team can upload:

A. Backend Authentication Middleware (Express Example)
Add this near the top of your Express app.js file:
// Simple middleware for basic auth (change to use env variables in production)
const AUTH_USER = 'marketing';
const AUTH_PASS = 'yourSecurePassword';

function basicAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Blog Upload"');
    return res.status(401).end();
  }
  // Decode base64
  const [user, pass] = Buffer.from(auth.split(' ')[1], 'base64').toString().split(':');
  if (user === AUTH_USER && pass === AUTH_PASS) {
    return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="Blog Upload"');
  res.status(401).end();
}

// Apply auth to upload endpoints
app.post('/api/posts', basicAuth, upload.single('image'), (req, res) => {
  // ...existing code...
});

B. Frontend Upload Form (with Basic Auth)
You can update the JS to prompt for credentials, or restrict access to the upload page itself (easiest: place the upload page behind HTTP basic auth via your web server, or deploy to a private subnet/intranet).

2. Updating Your Existing Blog Page to Fetch API Data
Assuming your blog HTML page currently contains hardcoded blog entries, make these changes:

A. Replace Hardcoded Content with Dynamic Fetch
Add this JavaScript in your blog HTML (just before </body>):

<script>
async function loadBlogPosts() {
  const response = await fetch('/api/posts');
  const posts = await response.json();

  const container = document.getElementById('blog-posts');
  container.innerHTML = '';

  posts.reverse().forEach(post => {
    const postDiv = document.createElement('div');
    postDiv.className = 'blog-post';

    const img = document.createElement('img');
    img.src = post.image;
    img.alt = 'Blog post image';
    postDiv.appendChild(img);

    const desc = document.createElement('p');
    desc.textContent = post.description;
    postDiv.appendChild(desc);

    if (post.url) {
      const link = document.createElement('a');
      link.href = post.url;
      link.textContent = 'Read more';
      link.target = '_blank';
      postDiv.appendChild(link);
    }
    container.appendChild(postDiv);
  });
}
window.onload = loadBlogPosts;
</script>

In your HTML body, add:
<div id="blog-posts"></div>

This will automatically load and show all blog posts from your backend.

3. Future: Sample React Component to List Blog Posts
When you migrate to React:
import React, { useEffect, useState } from 'react';

function BlogList() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch('/api/posts')
      .then(res => res.json())
      .then(setPosts);
  }, []);

  return (
    <div>
      {posts.slice().reverse().map(post => (
        <div className="blog-post" key={post.id}>
          <img src={post.image} alt="Blog post" />
          <p>{post.description}</p>
          {post.url && <a href={post.url} target="_blank" rel="noopener noreferrer">Read more</a>}
        </div>
      ))}
    </div>
  );
}

export default BlogList;

Summary
Upload page: Only accessible with credentials, uploads image/description/URL and writes to JSON via an API.

Blog display: Blog HTML fetches JSON from the API and renders posts automatically.

Future React: Drops into place, simply consumes /api/posts.



