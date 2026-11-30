import asyncio
from sqlalchemy import select
from app.db.session import AsyncSessionLocal
from app.models import User,UserRole
from app.core.security import hash_password
async def main():
    async with AsyncSessionLocal() as db:
        email=input("Admin email: ").strip().lower(); name=input("Admin name: ").strip(); password=input("Password (min 6): ").strip()
        if len(password)<6: raise ValueError("Password must contain at least 6 characters")
        user=await db.scalar(select(User).where(User.email==email))
        if user: user.name=name; user.password_hash=hash_password(password); user.role=UserRole.SUPER_ADMIN; user.is_active=True
        else: db.add(User(name=name,email=email,password_hash=hash_password(password),role=UserRole.SUPER_ADMIN))
        await db.commit(); print(f"Super admin ready: {email}")
if __name__=="__main__": asyncio.run(main())
