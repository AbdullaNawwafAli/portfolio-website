import { isAdminLogin } from "@/features/AdminLogin/server/utils/isAdminLogin"
import { afterEach, beforeEach, describe, expect, test } from "bun:test"

const { ADMIN_NAME, ADMIN_PASSWORD } = process.env

const restore = (key: string, value: string | undefined) => {
  if (value === undefined) delete process.env[key]
  else process.env[key] = value
}

describe("isAdminLogin", () => {
  beforeEach(() => {
    process.env.ADMIN_NAME = "ada"
    process.env.ADMIN_PASSWORD = "correct horse"
  })
  afterEach(() => {
    restore("ADMIN_NAME", ADMIN_NAME)
    restore("ADMIN_PASSWORD", ADMIN_PASSWORD)
  })

  test("accepts the name and password from the env", () => {
    expect(isAdminLogin({ name: "ada", password: "correct horse" })).toBe(true)
  })

  test("refuses a wrong name or password", () => {
    expect(isAdminLogin({ name: "bob", password: "correct horse" })).toBe(false)
    expect(isAdminLogin({ name: "ada", password: "wrong" })).toBe(false)
  })

  test("refuses missing or malformed values", () => {
    expect(isAdminLogin(undefined)).toBe(false)
    expect(isAdminLogin({ name: "ada" })).toBe(false)
    expect(isAdminLogin({ name: "ada", password: ["correct horse"] })).toBe(
      false
    )
  })

  test("refuses everyone while the env values are unset or empty", () => {
    process.env.ADMIN_PASSWORD = ""
    expect(isAdminLogin({ name: "ada", password: "" })).toBe(false)
    delete process.env.ADMIN_NAME
    delete process.env.ADMIN_PASSWORD
    expect(isAdminLogin({ name: "", password: "" })).toBe(false)
    expect(isAdminLogin({ name: "undefined", password: "undefined" })).toBe(
      false
    )
  })
})
