import z from "zod"

export const loginSchema = z.object({
  name: z.string().min(1, "Name is required"),
  password: z.string().min(1, "Password is required"),
})

export type LoginData = z.infer<typeof loginSchema>
