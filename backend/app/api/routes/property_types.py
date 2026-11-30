from fastapi import APIRouter

router=APIRouter(
    prefix="/property-types",
    tags=["Property Types"]
)

@router.get("")
async def list_property_types():
    return [
        {
            "value":"resort",
            "name":"Resort",
            "has_rooms":True,
            "has_addons":True,
            "has_guest_limits":True
        },
        {
            "value":"farmhouse",
            "name":"Farmhouse",
            "has_rooms":False,
            "has_addons":True,
            "has_guest_limits":True
        },
        {
            "value":"function_hall",
            "name":"Function Hall",
            "has_rooms":False,
            "has_addons":False,
            "has_guest_limits":False
        }
    ]