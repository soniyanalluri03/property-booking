
import {
  FaWifi,
  FaTv,
  FaSnowflake,
  FaCar,
  FaCarBattery,
  FaBoxTissue,
  FaPumpSoap,
  FaShower,
  FaVolleyballBall,
} from "react-icons/fa";
import { FaRegCreditCard,FaBottleWater } from "react-icons/fa6";
import { BiSolidCctv } from "react-icons/bi";
import {
  PiElevatorDuotone,
  PiFirstAidKitFill,
  PiHairDryerLight,
  PiBathtub,
} from "react-icons/pi";
import {
  GiMagicBroom,
  GiSoap,
  GiFireplace,
  GiToothbrush,
  GiBarbecue,
} from "react-icons/gi";
import {
  MdPool,
  MdLocalDining,
  MdOutlineSmokingRooms,
  MdOutlineLocalLaundryService,
  MdOutlineWineBar,
} from "react-icons/md";
import { TbFridge, TbRazor, TbIroningSteam } from "react-icons/tb";
import { BsTelephone } from "react-icons/bs";
import { IoLogoNoSmoking, IoMdBatteryCharging, IoMdBonfire } from "react-icons/io";
import { CgSmartHomeBoiler } from "react-icons/cg";

const amenityIcons = {
  WIFI: FaWifi,
  TV: FaTv,
  AC: FaSnowflake,
  CCTV: BiSolidCctv,
  PARKING: FaCar,
  "CREDIT CARD": FaRegCreditCard,
  TISSUE: FaBoxTissue,
  ELEVATOR: PiElevatorDuotone,
  "POWER BACKUP": FaCarBattery,
  "ROOM SERVICE": GiMagicBroom,
  POOL: MdPool,
  "DINING AREA": MdLocalDining,
  "WATER": FaBottleWater,
  "FIRST AID": PiFirstAidKitFill,
  SHAMPOO: FaPumpSoap,
  SOAP: GiSoap, 
  "SMOKING AREA": MdOutlineSmokingRooms,
  "HAIR DRYER": PiHairDryerLight,
  LAUNDRY: MdOutlineLocalLaundryService,
  FRIDGE: TbFridge,
  BAR: MdOutlineWineBar,
  TELEPHONE: BsTelephone,
  FIREPLACE: GiFireplace,
  IRONING: TbIroningSteam,
  "NO SMOKING": IoLogoNoSmoking,
  SHOWER: FaShower,
  BATHTUB: PiBathtub,
  RAZOR: TbRazor,
  TOOTHBRUSH: GiToothbrush,
  BARBECUE: GiBarbecue,
  INVERTER: IoMdBatteryCharging,
  BONFIRE: IoMdBonfire,
  GEYSER: CgSmartHomeBoiler,
  GAMES: FaVolleyballBall,
};

export default function AmenityIcon({ amenity, size = 18, className = "" }) {
  const key = String(amenity || "")
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .toUpperCase();

  const Icon = amenityIcons[key];

  if (!Icon) return null;

  return <Icon size={size} className={className} />;
}
