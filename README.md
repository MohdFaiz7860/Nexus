🚀 Getting Started
Prerequisites

Node.js v18+
MongoDB running locally on port 27017

1. Clone the repository
bashgit clone https://github.com/YOUR_USERNAME/social-media-app.git
cd social-media-app

2. Install dependencies
bashcd backend
npm install

3. Set up environment variables
bashcp .env.example .env
Edit .env with your values:
envMONGO_URI=mongodb://127.0.0.1:27017/minisocial
JWT_SECRET=your_secret_key_here

4. Start MongoDB
bash# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB

5. Run the server
bashnode server.js

6. Open the app
Visit http://localhost:5000 in your browser.
