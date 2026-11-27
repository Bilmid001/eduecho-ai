# How to Run EduEcho AI

## What You Need Installed First
* **Python** (version 3.10 or newer)
* **Node.js** (version 18 or newer)

---

## Step-by-Step Setup (All in One Place)

### 1. Unzip the Project
Extract `EduEcho-AI-FullStack-MVP.zip` so you have a folder named **`eduecho-ai`**.

### 2. Start the Backend (Terminal 1)
Open a terminal inside the **`eduecho-ai`** folder and run these commands one after the other:

```bash
cd backend
python -m venv venv


On Mac / Linux:
source venv/bin/activate

On Windows:
venv\Scripts\activate

Then install packages and start the server:
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000


Leave this terminal open. The backend is now running at http://localhost:8000.

(Optional: If you have a Google Gemini API key, open backend/.env and paste it after GEMINI_API_KEY=. If you leave it blank, the built-in demo AI still works completely.)


3. Start the Website Frontend (Terminal 2)
Open a second terminal inside the eduecho-ai folder and run:

cd frontend
npm install
npm run dev

4. Open the App in Your Browser
Go to: http://localhost:5173

Demo Login Details (Already Created for You)
Student Account:
Email: student@eduecho.ai
Password: Student123!

Admin Account:
Email: admin@eduecho.ai
Password: Admin123!

Alternative: One-Command Run (If You Have Docker)
If Docker Desktop is installed on your computer, open one terminal inside eduecho-ai and run:

docker-compose up --build
