import type { ReactElement } from 'react'
import type { NextPageWithLayout } from '../_app'
 
const Login: NextPageWithLayout = () => {
  return <p>Login page good okk</p>
}
 
Login.getLayout = function getLayout(page: ReactElement) {
  return (
    page
  )
}
 
export default Login