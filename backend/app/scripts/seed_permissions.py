import asyncio

from sqlalchemy import select

from app.db.session import AsyncSessionLocal
from app.models import Permission


PERMISSIONS = [
    # ADMIN MANAGEMENT
    {
        "code": "admins.view",
        "name": "View Admins",
        "module": "admins",
        "description": "View admin accounts",
    },
    {
        "code": "admins.create",
        "name": "Create Admins",
        "module": "admins",
        "description": "Create new admin accounts",
    },
    { 
        "code": "admins.update",
        "name": "Edit Admins",
        "module": "admins",
        "description": "Edit admin accounts",
    },
    {
        "code": "admins.delete",
        "name": "Delete Admins",
        "module": "admins",
        "description": "Delete admin accounts",
    },

    # HOTEL OWNER MANAGEMENT
    {
        "code": "owners.view",
        "name": "View Hotel Owners",
        "module": "owners",
        "description": "View hotel owner accounts",
    },
    {
        "code": "owners.create",
        "name": "Create Hotel Owners",
        "module": "owners",
        "description": "Create hotel owner accounts",
    },
    {
        "code": "owners.update",
        "name": "Edit Hotel Owners",
        "module": "owners",
        "description": "Edit hotel owner accounts",
    },
    {
        "code": "owners.delete",
        "name": "Delete Hotel Owners",
        "module": "owners",
        "description": "Delete hotel owner accounts",
    },

    # BLOCK DATES
    {
        "code": "block_dates.view",
        "name": "View Block Dates",
        "module": "block_dates",
        "description": "View blocked property and room dates",
    },
    {
        "code": "block_dates.create",
        "name": "Add Block Dates",
        "module": "block_dates",
        "description": "Block property or room availability dates",
    },
    {
        "code": "block_dates.update",
        "name": "Edit Block Dates",
        "module": "block_dates",
        "description": "Edit blocked dates",
    },
    {
        "code": "block_dates.delete",
        "name": "Remove Block Dates",
        "module": "block_dates",
        "description": "Remove blocked dates",
    },

    # MASTER DATA
    {
        "code": "master_data.view",
        "name": "View Master Data",
        "module": "master_data",
        "description": "View master data",
    },
    {
        "code": "master_data.create",
        "name": "Create Master Data",
        "module": "master_data",
        "description": "Create master data",
    },
    {
        "code": "master_data.update",
        "name": "Edit Master Data",
        "module": "master_data",
        "description": "Edit master data",
    },
    {
        "code": "master_data.delete",
        "name": "Delete Master Data",
        "module": "master_data",
        "description": "Delete master data",
    },

    # ADS / BANNERS
    {
        "code": "ads.view",
        "name": "View Ads",
        "module": "ads",
        "description": "View ads and banners",
    },
    {
        "code": "ads.create",
        "name": "Create Ads",
        "module": "ads",
        "description": "Create ads and banners",
    },
    {
        "code": "ads.update",
        "name": "Edit Ads",
        "module": "ads",
        "description": "Edit ads and banners",
    },
    {
        "code": "ads.delete",
        "name": "Delete Ads",
        "module": "ads",
        "description": "Delete ads and banners",
    },

    # PROPERTIES
    {
        "code": "properties.view",
        "name": "View Properties",
        "module": "properties",
        "description": "View properties",
    },
    {
        "code": "properties.create",
        "name": "Add Properties",
        "module": "properties",
        "description": "Create properties",
    },
    {
        "code": "properties.update",
        "name": "Edit Properties",
        "module": "properties",
        "description": "Edit properties",
    },
    {
        "code": "properties.delete",
        "name": "Delete Properties",
        "module": "properties",
        "description": "Delete properties",
    },

    # BOOKINGS
    {
        "code": "bookings.view",
        "name": "View Bookings",
        "module": "bookings",
        "description": "View bookings",
    },

    # USERS
    {
        "code": "users.view",
        "name": "View Users",
        "module": "users",
        "description": "View customer users",
    },
    {
        "code": "users.create",
        "name": "Add Users",
        "module": "users",
        "description": "Create customer users",
    },
    {
        "code": "users.update",
        "name": "Edit Users",
        "module": "users",
        "description": "Edit customer users",
    },
    {
        "code": "users.delete",
        "name": "Delete Users",
        "module": "users",
        "description": "Delete customer users",
    },

    # DASHBOARD
    {
        "code": "dashboard.view",
        "name": "View Dashboard",
        "module": "dashboard",
        "description": "View dashboard",
    },
    # DASHBOARD
{
    "code": "dashboard.earnings",
    "name": "View Earnings",
    "module": "dashboard",
    "description": "View dashboard earnings and revenue statistics",
},

{
    "code": "dashboard.statistics",
    "name": "View Statistics",
    "module": "dashboard",
    "description": "View dashboard statistics",
},

# OWNER PROPERTY ASSIGNMENT
{
    "code": "owners.assign_properties",
    "name": "Assign Properties to Owners",
    "module": "owners",
    "description": "Assign or change properties belonging to an owner",
},

# ROOMS
{
    "code": "rooms.view",
    "name": "View Rooms",
    "module": "rooms",
    "description": "View property rooms",
},
{
    "code": "rooms.create",
    "name": "Add Rooms",
    "module": "rooms",
    "description": "Create property rooms",
},
{
    "code": "rooms.update",
    "name": "Edit Rooms",
    "module": "rooms",
    "description": "Edit property rooms",
},
{
    "code": "rooms.delete",
    "name": "Delete Rooms",
    "module": "rooms",
    "description": "Delete property rooms",
},

# INVENTORY
{
    "code": "inventory.view",
    "name": "View Inventory",
    "module": "inventory",
    "description": "View room inventory",
},
{
    "code": "inventory.create",
    "name": "Add Inventory",
    "module": "inventory",
    "description": "Create room inventory",
},
{
    "code": "inventory.update",
    "name": "Edit Inventory",
    "module": "inventory",
    "description": "Update room inventory",
},
{
    "code": "inventory.delete",
    "name": "Delete Inventory",
    "module": "inventory",
    "description": "Delete room inventory",
},

# BOOKINGS
{
    "code": "bookings.create",
    "name": "Create Bookings",
    "module": "bookings",
    "description": "Create bookings from admin dashboard",
},
{
    "code": "bookings.update",
    "name": "Edit Bookings",
    "module": "bookings",
    "description": "Update booking and payment status",
},

# REVIEWS
{
    "code": "reviews.view",
    "name": "View Reviews",
    "module": "reviews",
    "description": "View reviews and ratings",
},

{
    "code": "reviews.update",
    "name": "Manage Reviews",
    "module": "reviews",
    "description": "Approve or unpublish reviews",
},

# COUPONS
{
    "code": "coupons.view",
    "name": "View Coupons",
    "module": "coupons",
    "description": "View coupons",
},
{
    "code": "coupons.create",
    "name": "Add Coupons",
    "module": "coupons",
    "description": "Create coupons",
},
{
    "code": "coupons.update",
    "name": "Edit Coupons",
    "module": "coupons",
    "description": "Edit coupons",
},
{
    "code": "coupons.delete",
    "name": "Delete Coupons",
    "module": "coupons",
    "description": "Delete coupons",
},

# PAYMENTS / TRANSACTIONS
{
    "code": "payments.view",
    "name": "View Payments",
    "module": "payments",
    "description": "View transactions and payment details",
},
{
    "code": "payments.update",
    "name": "Manage Payments",
    "module": "payments",
    "description": "Update payment information and payment status",
},
]


async def main():
    async with AsyncSessionLocal() as db:
        created = 0
        updated = 0

        for data in PERMISSIONS:
            permission = await db.scalar(
                select(Permission).where(
                    Permission.code == data["code"]
                )
            )

            if permission:
                permission.name = data["name"]
                permission.module = data["module"]
                permission.description = data["description"]
                permission.is_active = True

                updated += 1

            else:
                db.add(
                    Permission(
                        code=data["code"],
                        name=data["name"],
                        module=data["module"],
                        description=data["description"],
                        is_active=True,
                    )
                )

                created += 1

        await db.commit()

        print("Permission seed completed")
        print(f"Created: {created}")
        print(f"Updated: {updated}")
        print(f"Total permissions: {len(PERMISSIONS)}")


if __name__ == "__main__":
    asyncio.run(main())