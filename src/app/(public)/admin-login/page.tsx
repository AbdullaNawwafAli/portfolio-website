import GithubLoginButton from "@/features/AdminLogin/components/GithubLoginButton"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import PageLayoutWrapper from "@/ui/wrappers/PageLayoutWrapper"

const AdminLoginPage = () => {
  return (
    <PageLayoutWrapper className="items-start">
      <PageHeaderTypography>STOP!! WHO GOES THERE?</PageHeaderTypography>
      <p className="text-xl md:text-2xl">
        IDENTIFY THYSELF! WHAT&apos;S THE SECRET PHRASE?
      </p>
      <GithubLoginButton />
    </PageLayoutWrapper>
  )
}

export default AdminLoginPage
