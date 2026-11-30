from fastapi import APIRouter

from app.api.routes import (
    addons,
    admins,
    auth,
    bookings,
    dashboard,
    inventory,
    master_data,
    owner,
    properties,
    payments,
    property_types,
    promotions,
    reviews,
    uploads,
    users,
)


api_router = APIRouter()


routers = (
    auth.router,
    users.router,
    admins.router,
    properties.router,
    inventory.router,
    bookings.router,
    promotions.router,
    reviews.router,
    uploads.router,
    dashboard.router,
    addons.router,
    payments.router,
    property_types.router,
    master_data.router,
    owner.router,
)


for router in routers:
    api_router.include_router(router)