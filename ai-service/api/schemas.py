"""Entrée et sortie du service : colonnes de la table « listings » utiles à l'estimation."""

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class Listing(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Express peut envoyer la ligne entière

    property_type: str = Field(max_length=40)
    region: str = Field(max_length=60)
    district: Optional[str] = Field(default=None, max_length=120)
    surface: Optional[float] = Field(default=None, ge=0, le=100_000)
    rooms: Optional[int] = Field(default=None, ge=0, le=100)
    floor: Optional[int] = Field(default=None, ge=-5, le=200)
    furnished: Optional[bool] = None
    parking: Optional[bool] = None
    air_conditioning: Optional[bool] = None
    heating: Optional[bool] = None
    elevator: Optional[bool] = None
    price: Optional[float] = Field(default=None, gt=0, le=10_000_000)


class Estimate(BaseModel):
    available: bool
    reason: Optional[str] = None
    estimated_price: Optional[int] = None
    range_low: Optional[int] = None
    range_high: Optional[int] = None
    price_gap_pct: Optional[float] = None
    price_flag: Optional[str] = None
    district_known: Optional[bool] = None
