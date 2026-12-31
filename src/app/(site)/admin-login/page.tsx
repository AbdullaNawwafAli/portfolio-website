import LoginForm from "@/features/auth/components/LoginForm"
import PageHeaderTypography from "@/ui/page/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/page/PageLayoutWrapper"

/** The page where the Admin signs in. */
const AdminLoginPage = () => {
  return (
    <PageLayoutWrapper className="items-start">
      <PageHeaderTypography>STOP!! WHO GOES THERE?</PageHeaderTypography>
      <p className="text-xl md:text-2xl">
        IDENTIFY THYSELF! WHAT&apos;S THE SECRET PHRASE?
      </p>
      <LoginForm />
    </PageLayoutWrapper>
  )
}

export default AdminLoginPage
