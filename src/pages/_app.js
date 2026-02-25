'use client';
import { useRouter } from "next/router";
import RootLayout from "@/layout";
import LoginLayout from "@/layouts/LoginLayout"; // Crie esse layout para a página de login
import './../css/index.css'
import { AuthProvider } from "@/context/AuthContext";
import { UserProvider } from "@/context/UserContext";
import { ToastContainer } from "react-toastify";
import { LoadingProvider } from "@/context/LoadingContext";
import LoadingModal from "@/components/modal/LoadingModal";
import { CampaignProvider } from "@/context/CampaignContext";
import 'react-phone-number-input/style.css'
import { StoreProvider } from "@/context/StoreContext";
import { LoginWarningProvider } from "@/context/LoginWarningContext";
import LoginWarningModal from "@/components/modal/LoginWarningModal";
import { LeverageRequestProvider } from "@/context/LeverageRequestContext";
import { PlanProvider } from "@/context/PlanContext";
import { DashProvider } from "@/context/DashContext";
import ErrorBoundary from "@/treatment/errorBoundary";
import { BankProvider } from "@/context/BankContext";
import { SystemProvider } from "@/context/SystemContext";

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const isLoginPage = router.pathname === "/login";
  const isInternalErrorPage = router.pathname === "/erro-interno";
  const isNotFoundPage = router.pathname === "/404";

  return (
    <ErrorBoundary>
      <LoadingProvider>
        <LoadingModal />
        <AuthProvider>
          <DashProvider>
            <SystemProvider>
            <BankProvider>
            <StoreProvider>
              <UserProvider>
                <CampaignProvider>
                  <PlanProvider>
                    <LoginWarningProvider>
                      <ToastContainer />
                      <LoginWarningModal />
                      {(isLoginPage || isInternalErrorPage || isNotFoundPage) ? (
                        <LoginLayout>
                          <Component {...pageProps} />
                        </LoginLayout>
                      ) : (
                        <RootLayout>
                          <LeverageRequestProvider>
                            <Component {...pageProps} />
                          </LeverageRequestProvider>
                        </RootLayout>
                      )}
                    </LoginWarningProvider>
                  </PlanProvider>
                </CampaignProvider>
              </UserProvider>
            </StoreProvider>
            </BankProvider>
            </SystemProvider>
          </DashProvider>
        </AuthProvider>
      </LoadingProvider>
    </ErrorBoundary>
  );
}
