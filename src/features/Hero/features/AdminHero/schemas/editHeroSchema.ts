import { findLocation } from "@/features/Hero/utils/locations"
import z from "zod"

export const editHeroFormSchema = z.object({
  greeting: z
    .string()
    .min(1, "Greeting is required.")
    .max(60, "Greeting must be at most 60 characters."),
  name: z
    .string()
    .min(5, "Name must be at least 5 characters.")
    .max(32, "Name must be at most 32 characters."),
  roleIntro: z
    .string()
    .min(1, "Text before role is required.")
    .max(60, "Text before role must be at most 60 characters."),
  nameSubtext: z
    .string()
    .min(5, "Name subtext must be at least 5 characters.")
    .max(32, "Name subtext must be at most 32 characters."),
  basedIn: z
    .string()
    .min(1, "Text before city is required.")
    .max(60, "Text before city must be at most 60 characters."),
  // Its time zone comes from the list, so it has to be on it
  location: z
    .string()
    .refine((label) => !!findLocation(label), "Choose a city from the list."),
  // Optional: Visitors see neither of these without any positions
  openTo: z
    .string()
    .max(60, "Text before positions must be at most 60 characters."),
  positions: z.string().max(100, "Positions must be at most 100 characters."),
  heroDescription: z
    .string()
    .min(20, "Hero description must be at least 20 characters."),
  email: z.email(),
  instagramUrl: z
    .string()
    .min(1, "Instagram URL must be at least 1 character."),
  linkedInUrl: z.string().min(1, "LinkedIn URL must be at least 1 character."),
  githubUrl: z.string().min(1, "GitHub URL must be at least 1 character."),
})
