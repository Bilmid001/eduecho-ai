from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(..., min_length=6)
    education_level: Optional[str] = "Undergraduate"
    institution: Optional[str] = ""
    preferred_format: Optional[str] = "Audio + Structured Text"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    education_level: Optional[str] = Field(None, max_length=100)
    institution: Optional[str] = Field(None, max_length=200)
    preferred_format: Optional[str] = Field(None, max_length=100)
    current_password: Optional[str] = None
    new_password: Optional[str] = Field(None, min_length=6)

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class PreferenceUpdate(BaseModel):
    preferred_voice: Optional[str] = None
    speech_speed: Optional[float] = Field(None, ge=0.5, le=2.5)
    text_size: Optional[str] = None
    high_contrast: Optional[bool] = None
    preferred_language: Optional[str] = None

class PreferenceOut(BaseModel):
    preferred_voice: str
    speech_speed: float
    text_size: str
    high_contrast: bool
    preferred_language: str
    class Config:
        from_attributes = True

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    education_level: Optional[str]
    institution: Optional[str]
    preferred_format: Optional[str]
    role: str
    is_active: bool
    created_at: datetime
    preferences: Optional[PreferenceOut] = None
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class EquationRequest(BaseModel):
    equation: str = Field(..., min_length=1)
    context: Optional[str] = ""

class QuestionRequest(BaseModel):
    material_id: Optional[int] = None
    question: str = Field(..., min_length=2)

class TextTranslationRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=12000)
    language: str = Field(..., pattern="^(pidgin|hausa|yoruba|igbo)$")

class SpeechSynthesisRequest(TextTranslationRequest):
    pass

class MaterialRename(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)

class FeedbackCreate(BaseModel):
    material_id: Optional[int] = None
    feedback_type: str
    feedback_message: str = Field(..., min_length=3)

class ExplanationOut(BaseModel):
    id: int
    extracted_text: str
    generated_explanation: str
    audio_script: str
    confidence_information: str
    processing_time_ms: int
    created_at: datetime
    class Config:
        from_attributes = True

class MaterialOut(BaseModel):
    id: int
    title: str
    file_type: str
    file_location: Optional[str]
    material_category: str
    processing_status: str
    is_saved: bool
    created_at: datetime
    explanation: Optional[ExplanationOut] = None
    class Config:
        from_attributes = True
