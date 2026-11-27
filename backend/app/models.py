from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

def utcnow():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    education_level = Column(String(100), default="Undergraduate")
    institution = Column(String(200), default="")
    preferred_format = Column(String(100), default="Audio + Structured Text")
    role = Column(String(50), default="student")  # 'student' or 'admin'
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)

    preferences = relationship("UserPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    materials = relationship("LearningMaterial", back_populates="user", cascade="all, delete-orphan")
    questions = relationship("Question", back_populates="user", cascade="all, delete-orphan")
    feedbacks = relationship("UserFeedback", back_populates="user", cascade="all, delete-orphan")

class UserPreference(Base):
    __tablename__ = "user_preferences"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    preferred_voice = Column(String(100), default="default")
    speech_speed = Column(Float, default=1.0)
    text_size = Column(String(30), default="medium")  # small, medium, large, xlarge
    high_contrast = Column(Boolean, default=False)
    preferred_language = Column(String(50), default="en-NG")

    user = relationship("User", back_populates="preferences")

class LearningMaterial(Base):
    __tablename__ = "learning_materials"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)
    file_location = Column(String(500), nullable=True)
    material_category = Column(String(100), default="Diagram")  # Diagram, Equation, Lecture Note, Document
    processing_status = Column(String(50), default="completed")
    is_saved = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)

    user = relationship("User", back_populates="materials")
    explanation = relationship("AIExplanation", back_populates="material", uselist=False, cascade="all, delete-orphan")
    questions = relationship("Question", back_populates="material", cascade="all, delete-orphan")

class AIExplanation(Base):
    __tablename__ = "ai_explanations"
    id = Column(Integer, primary_key=True, index=True)
    material_id = Column(Integer, ForeignKey("learning_materials.id"), unique=True, nullable=False)
    extracted_text = Column(Text, default="")
    generated_explanation = Column(Text, nullable=False)
    audio_script = Column(Text, nullable=False)
    confidence_information = Column(String(255), default="High confidence (96%)")
    processing_time_ms = Column(Integer, default=840)
    created_at = Column(DateTime, default=utcnow)

    material = relationship("LearningMaterial", back_populates="explanation")
    audio_lesson = relationship("AudioLesson", back_populates="explanation", uselist=False, cascade="all, delete-orphan")

class Question(Base):
    __tablename__ = "questions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("learning_materials.id"), nullable=True)
    question = Column(Text, nullable=False)
    ai_response = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    user = relationship("User", back_populates="questions")
    material = relationship("LearningMaterial", back_populates="questions")

class AudioLesson(Base):
    __tablename__ = "audio_lessons"
    id = Column(Integer, primary_key=True, index=True)
    explanation_id = Column(Integer, ForeignKey("ai_explanations.id"), unique=True, nullable=False)
    audio_location = Column(String(500), default="browser-tts")
    duration = Column(String(50), default="01:45")
    created_at = Column(DateTime, default=utcnow)

    explanation = relationship("AIExplanation", back_populates="audio_lesson")

class UserFeedback(Base):
    __tablename__ = "user_feedback"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("learning_materials.id"), nullable=True)
    feedback_type = Column(String(100), nullable=False)
    feedback_message = Column(Text, nullable=False)
    status = Column(String(50), default="open")
    created_at = Column(DateTime, default=utcnow)

    user = relationship("User", back_populates="feedbacks")
