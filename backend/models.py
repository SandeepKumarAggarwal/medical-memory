from pydantic import BaseModel
from typing import Optional, List
from datetime import date


class Member(BaseModel):
    id: str
    name: str
    dateOfBirth: str
    relationship: str


class MedicineCreate(BaseModel):
    memberId: str
    memberName: str
    name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    reason: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    status: str = "current"  # "current" | "past"
    prescribedBy: Optional[str] = None
    notes: Optional[str] = None


class MedicineUpdate(BaseModel):
    name: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    reason: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    status: Optional[str] = None
    prescribedBy: Optional[str] = None
    notes: Optional[str] = None


class VisitCreate(BaseModel):
    memberId: str
    memberName: str
    doctorName: str
    specialty: Optional[str] = None
    visitDate: str
    reason: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None
    followUpDate: Optional[str] = None


class VisitUpdate(BaseModel):
    doctorName: Optional[str] = None
    specialty: Optional[str] = None
    visitDate: Optional[str] = None
    reason: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None
    followUpDate: Optional[str] = None


class ChatMessageItem(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessageItem]
