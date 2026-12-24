import {
  CITY_GROUPS,
  findLocation,
  toLabel,
} from "@/features/Hero/utils/locations"

interface EntryPlace {
  /** Missing on Education Entries made before they had one */
  city: string | null
  country: string
}

/** The form field that picks an entry's city and country together */
export const LOCATION_FIELD = {
  label: "Location",
  placeholder: "Select city",
  groups: CITY_GROUPS,
  searchPlaceholder: "Search for a city or country",
  emptyText: "No city found.",
}

/** What the form's location field starts with */
export const toFormLocation = (entry?: EntryPlace) =>
  entry?.city ? toLabel(entry.city, entry.country) : ""

/** What to save: an entry typed in by hand may be somewhere not on the list */
export const fromFormLocation = (label: string, entry?: EntryPlace) => {
  const { city, country } = findLocation(label) ?? entry ?? {}
  return { city: city ?? "", country: country ?? "" }
}
