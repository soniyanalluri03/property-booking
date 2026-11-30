import re, secrets
from datetime import datetime, timezone
from decimal import Decimal

def slugify(value:str)->str:
    value=re.sub(r"[^a-zA-Z0-9]+","-",value.lower()).strip("-")
    return value or secrets.token_hex(4)
def booking_number()->str:
    return "TA"+datetime.now(timezone.utc).strftime("%y%m%d")+secrets.token_hex(3).upper()
def calculate_discount(coupon, amount:Decimal)->Decimal:
    if not coupon or not coupon.active or amount < coupon.min_amount: return Decimal("0")
    if coupon.expiry and coupon.expiry < datetime.now(timezone.utc).date(): return Decimal("0")
    if coupon.discount_type=="percent":
        discount=(amount*coupon.discount_value/Decimal("100"))
        if coupon.max_discount is not None: discount=min(discount,coupon.max_discount)
        return discount.quantize(Decimal("0.01"))
    return min(coupon.discount_value, amount)
