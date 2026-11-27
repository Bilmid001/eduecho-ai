import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import engine, SessionLocal, Base
from .models import User, UserPreference, LearningMaterial, AIExplanation, AudioLesson
from .auth import get_password_hash
from .routers import auth_router, materials_router, interaction_router, admin_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="EduEcho AI API",
    description="Turning Visual Lessons into Accessible Knowledge — Backend API for Blind & Low-Vision Students",
    version="1.0.0"
)

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth_router.router)
app.include_router(materials_router.router)
app.include_router(interaction_router.router)
app.include_router(admin_router.router)

def seed_demo_data():
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            student = User(
                full_name="Amina Okafor",
                email="student@eduecho.ai",
                password_hash=get_password_hash("Student123!"),
                education_level="Undergraduate (200 Level)",
                institution="University of Abuja",
                preferred_format="Audio + Structured Text",
                role="student"
            )
            admin = User(
                full_name="EduEcho Accessibility Admin",
                email="admin@eduecho.ai",
                password_hash=get_password_hash("Admin123!"),
                education_level="Staff",
                institution="EduEcho AI Nigeria",
                role="admin"
            )
            db.add_all([student, admin])
            db.flush()

            db.add(UserPreference(user_id=student.id, speech_speed=1.0, text_size="medium", high_contrast=False))
            db.add(UserPreference(user_id=admin.id, speech_speed=1.0, text_size="medium", high_contrast=False))

            sample_mat = LearningMaterial(
                user_id=student.id,
                title="Biology Diagram: Chambers of the Human Heart",
                file_type="PNG",
                material_category="Diagram",
                processing_status="completed",
                is_saved=True
            )
            db.add(sample_mat)
            db.flush()

            exp_text = (
                "## Overview\n"
                "The image shows the human heart. It contains four chambers: two upper chambers called the **atria** "
                "and two lower chambers called the **ventricles**.\n\n"
                "## Blood Flow & Spatial Structure\n"
                "- **Right Atrium (Top Left on Diagram):** Receives deoxygenated blood from the body.\n"
                "- **Right Ventricle (Bottom Left):** Pumps deoxygenated blood to the lungs for oxygen.\n"
                "- **Left Atrium (Top Right):** Receives oxygen-rich blood returning from the lungs.\n"
                "- **Left Ventricle (Bottom Right):** Pumps oxygenated blood out through the aorta to the rest of the body."
            )
            exp = AIExplanation(
                material_id=sample_mat.id,
                extracted_text="Labels: Right Atrium, Left Atrium, Right Ventricle, Left Ventricle, Aorta, Pulmonary Artery",
                generated_explanation=exp_text,
                audio_script="The image shows the human heart. It contains four chambers. The upper chambers are called the atria, while the lower chambers are called the ventricles. The right side pumps blood to the lungs, and the left side pumps oxygen-rich blood to the body.",
                confidence_information="Demo sample lesson. Upload a new image after configuring Gemini for live visual analysis.",
                processing_time_ms=720
            )
            db.add(exp)
            db.flush()
            db.add(AudioLesson(explanation_id=exp.id, audio_location="tts-ready", duration="00:48"))
            db.commit()
    finally:
        db.close()

seed_demo_data()

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "EduEcho AI", "tagline": "Turning Visual Lessons into Accessible Knowledge."}
