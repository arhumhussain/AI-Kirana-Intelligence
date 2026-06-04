from enum import Enum

class StaffRole(str, Enum):
    ADMIN = "admin"
    STAFF = "staff"

class ProductUnit(str, Enum):
    KG = "kg"
    GRAM = "g"
    LITER = "l"
    MILLILITER = "ml"
    PACK = "pack"
    PIECE = "pcs"
    DOZEN = "dozen"
