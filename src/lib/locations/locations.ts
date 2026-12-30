import { CITIES_BY_COUNTRY } from "./cities"

export interface Location {
  /** What a Bio stores and the hero shows, such as "Malé, Maldives" */
  label: string
  city: string
  country: string
  timeZone: string
}

/**
 * Names a city with its country, or only once for a city that is its own
 * country.
 */
export const toLabel = (city: string, country: string) =>
  city === country ? city : `${city}, ${country}`

export const LOCATIONS: readonly Location[] = Object.entries(
  CITIES_BY_COUNTRY
).flatMap(([country, cities]) =>
  Object.entries(cities).map(([city, timeZone]) => ({
    label: toLabel(city, country),
    city,
    country,
    timeZone,
  }))
)

/** The same cities for a drop-down, under their countries */
export const CITY_GROUPS = Object.keys(CITIES_BY_COUNTRY).map((country) => ({
  heading: country,
  options: LOCATIONS.filter((l) => l.country === country).map(
    ({ label, city }) => ({ value: label, label: city })
  ),
}))

const byLabel = new Map(LOCATIONS.map((location) => [location.label, location]))

/** Finds a location by its label. */
export const findLocation = (label: string) => byLabel.get(label)
