import asyncio
from sqlalchemy import select
from app.db.session import AsyncSessionLocal
from app.models.entities import User, UserRole


async def main():
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(User).where(User.role == UserRole.SUPER_ADMIN)
        )

        users = result.scalars().all()

        if not users:
            print("No Super Admin found.")
            return

        for user in users:
            print("Email:", user.email)
            print("Role:", user.role.value)
            print("Status:", user.status.value)
            print("Active:", user.is_active)
            print("Email Verified:", user.email_verified)
            print()


asyncio.run(main())