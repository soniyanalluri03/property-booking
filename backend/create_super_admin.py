import asyncio
import getpass

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal
from app.models.entities import User, UserRole, UserStatus


async def main():
    print("stayluxe Super Admin Bootstrap")
    print()

    name = input("Name: ").strip()
    email = input("Email: ").strip().lower()
    password = getpass.getpass("Password: ")

    if not name:
        print("Name is required.")
        return

    if not email:
        print("Email is required.")
        return

    if len(password) < 6:
        print("Password must contain at least 6 characters.")
        return

    async with AsyncSessionLocal() as db:
        existing = await db.scalar(
            select(User).where(User.email == email)
        )

        if existing:
            print(f"User with email {email} already exists.")
            return

        active_super_admin = await db.scalar(
            select(User).where(
                User.role == UserRole.SUPER_ADMIN,
                User.is_active.is_(True),
            )
        )

        if active_super_admin:
            print("An active Super Admin already exists.")
            return

        user = User(
            name=name,
            email=email,
            phone=None,
            password_hash=hash_password(password),
            role=UserRole.SUPER_ADMIN,
            status=UserStatus.APPROVED,
            is_active=True,
            email_verified=False,
            aadhar=None,
            pan=None,
            avatar_url=None,
        )

        db.add(user)
        await db.commit()
        await db.refresh(user)

        print()
        print("Super Admin created successfully.")
        print("Email:", user.email)
        print("Role:", user.role.value)
        print("Status:", user.status.value)
        print("Active:", user.is_active)
        print("Email Verified:", user.email_verified)


asyncio.run(main())