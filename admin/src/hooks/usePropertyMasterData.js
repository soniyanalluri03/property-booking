import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getCountries,
  getStates,
  getCities,
  getPropertyAmenities,
  getRoomAmenities,
  getPaymentMethods,
  getMasterPropertyTypes,
} from "../api";


/* =========================================================
   FALLBACK TYPES

   These are used only when the Property Type
   master API completely fails / returns nothing.
========================================================= */

const fallbackTypes = [
  {
    id: "fallback-resort",
    name: "Resort",
    code: "RESORT",

    rooms_required: true,

    min_guests_required: true,
    max_guests_required: true,

    extra_guests_allowed: true,
    extra_guest_price_required: true,

    addons_allowed: true,
    addons_required: false,

    is_active: true,
  },

  {
    id: "fallback-farmhouse",
    name: "Farmhouse",
    code: "FARMHOUSE",

    rooms_required: false,

    min_guests_required: true,
    max_guests_required: true,

    extra_guests_allowed: true,
    extra_guest_price_required: true,

    addons_allowed: true,
    addons_required: false,

    is_active: true,
  },

  {
    id: "fallback-function-hall",
    name: "Function Hall",
    code: "FUNCTION_HALL",

    rooms_required: false,

    min_guests_required: false,
    max_guests_required: false,

    extra_guests_allowed: false,
    extra_guest_price_required: false,

    addons_allowed: false,
    addons_required: false,

    is_active: true,
  },
];


/* =========================================================
   NORMALIZE PROPERTY TYPE CODE
========================================================= */

export const normalizePropertyTypeCode = (
  code = ""
) => {
  const normalized = String(code)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");


  /*
   * Allow common variations from Master Data.
   */

  if (
    normalized === "farm_house"
  ) {
    return "farmhouse";
  }

  if (
    normalized === "functionhall" ||
    normalized === "function_hall"
  ) {
    return "function_hall";
  }

  return normalized;
};


/* =========================================================
   HOOK
========================================================= */

export default function usePropertyMasterData(
  form
) {
  /* =======================================================
     STATE
  ======================================================= */

  const [
    countries,
    setCountries,
  ] = useState([]);

  const [
    states,
    setStates,
  ] = useState([]);

  const [
    cities,
    setCities,
  ] = useState([]);

  const [
    propertyAmenities,
    setPropertyAmenities,
  ] = useState([]);

  const [
    roomAmenities,
    setRoomAmenities,
  ] = useState([]);

  const [
    paymentMethods,
    setPaymentMethods,
  ] = useState([]);

  const [
    propertyTypes,
    setPropertyTypes,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");


  /* =======================================================
     LOAD MAIN MASTER DATA
  ======================================================= */

  useEffect(() => {
    let active = true;


    const loadMasters =
      async () => {
        try {
          setLoading(true);


          const [
            countryRows,
            propAmenities,
            roomAmenitiesRows,
            payments,
            types,
          ] = await Promise.all([
            getCountries({
              active_only: true,
            }),

            getPropertyAmenities({
              active_only: true,
            }),

            getRoomAmenities({
              active_only: true,
            }),

            getPaymentMethods({
              active_only: true,
            }),

            getMasterPropertyTypes({
              active_only: true,
            }),
          ]);


          if (!active) {
            return;
          }


          /* ===============================================
             OTHER MASTER DATA
          =============================================== */

          setCountries(
            Array.isArray(
              countryRows
            )
              ? countryRows
              : []
          );

          setPropertyAmenities(
            Array.isArray(
              propAmenities
            )
              ? propAmenities
              : []
          );

          setRoomAmenities(
            Array.isArray(
              roomAmenitiesRows
            )
              ? roomAmenitiesRows
              : []
          );

          setPaymentMethods(
            Array.isArray(
              payments
            )
              ? payments
              : []
          );


          /* ===============================================
             PROPERTY TYPES
          =============================================== */

          console.log(
            "PROPERTY TYPES API RESPONSE:",
            types
          );


          const rows =
            Array.isArray(types)
              ? types
              : [];


          /*
 * Property types come completely
 * from Property Type Master Data.
 *
 * Do not filter by hardcoded codes.
 */
const activePropertyTypes =
  rows.filter(
    (item) =>
      item.is_active !== false
  );


if (
  activePropertyTypes.length >
  0
) {
  setPropertyTypes(
    activePropertyTypes
  );
} else {
  setPropertyTypes(
    fallbackTypes
  );
}


          setError("");

        } catch (e) {
          if (!active) {
            return;
          }


          console.error(
            "MASTER DATA LOAD ERROR:",
            e
          );


          setError(
            e?.response?.data
              ?.detail ||
              "Unable to load master data"
          );


          setPropertyTypes(
            fallbackTypes
          );

        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };


    loadMasters();


    return () => {
      active = false;
    };
  }, []);


  /* =======================================================
     SELECTED COUNTRY
  ======================================================= */

  const selectedCountry =
    useMemo(
      () =>
        countries.find(
          (item) =>
            item.name ===
            form.country
        ) || null,

      [
        countries,
        form.country,
      ]
    );


  /* =======================================================
     STATES
  ======================================================= */

  useEffect(() => {
    let active = true;


    if (
      !selectedCountry?.id
    ) {
      setStates([]);
      setCities([]);

      return undefined;
    }


    getStates({
      country_id:
        selectedCountry.id,

      active_only:
        true,
    })
      .then(
        (rows) => {
          if (active) {
            setStates(
              Array.isArray(
                rows
              )
                ? rows
                : []
            );
          }
        }
      )
      .catch(
        (err) => {
          console.error(
            "STATES LOAD ERROR:",
            err
          );

          if (active) {
            setStates([]);
          }
        }
      );


    return () => {
      active = false;
    };
  }, [
    selectedCountry?.id,
  ]);


  /* =======================================================
     SELECTED STATE
  ======================================================= */

  const selectedState =
    useMemo(
      () =>
        states.find(
          (item) =>
            item.name ===
            form.state
        ) || null,

      [
        states,
        form.state,
      ]
    );


  /* =======================================================
     CITIES
  ======================================================= */

  useEffect(() => {
    let active = true;


    if (
      !selectedState?.id
    ) {
      setCities([]);

      return undefined;
    }


    getCities({
      state_id:
        selectedState.id,

      active_only:
        true,
    })
      .then(
        (rows) => {
          if (active) {
            setCities(
              Array.isArray(
                rows
              )
                ? rows
                : []
            );
          }
        }
      )
      .catch(
        (err) => {
          console.error(
            "CITIES LOAD ERROR:",
            err
          );

          if (active) {
            setCities([]);
          }
        }
      );


    return () => {
      active = false;
    };
  }, [
    selectedState?.id,
  ]);


  /* =======================================================
     SELECTED PROPERTY TYPE
  ======================================================= */

  const selectedType =
    useMemo(
      () =>
        propertyTypes.find(
          (item) =>
            normalizePropertyTypeCode(
              item.code
            ) ===
            normalizePropertyTypeCode(
              form.property_type
            )
        ) || null,

      [
        propertyTypes,
        form.property_type,
      ]
    );


  /* =======================================================
     RETURN
  ======================================================= */

  return {
    countries,
    states,
    cities,

    propertyAmenities,
    roomAmenities,
    paymentMethods,

    propertyTypes,

    selectedCountry,
    selectedState,
    selectedType,

    loading,
    error,
  };
}