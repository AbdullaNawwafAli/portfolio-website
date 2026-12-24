import { CITIES_BY_COUNTRY } from "@/features/Hero/constants/cities"

export interface Location {
  /** What a Bio stores and the hero shows, such as "Malé, Maldives" */
  label: string
  city: string
  country: string
  timeZone: string
}

const toLabel = (city: string, country: string) =>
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

const byLabel = new Map(LOCATIONS.map((location) => [location.label, location]))

export const findLocation = (label: string) => byLabel.get(label)

/** Lets "male" find "Malé" */
export const withoutAccents = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "")
