import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import { fetchWithErrorHandling } from "@/treatment/fetch";

const DashContext = createContext();
const apiUrl = process.env.NEXT_PUBLIC_API;

export const DashProvider = ({ children }) => {

  const { getToken } = useAuth();
  const router = useRouter();

  const getViewOne = async (startDate, endDate) => {

    const user = getToken();

    if (!user) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    const response = await fetchWithErrorHandling(`${apiUrl}/dash/view/one`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ startDate, endDate })
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok){
      const data = await response.json();
      return { status: true, data };
    }
    else return { status: false, data: response };
  }

  return (
    <DashContext.Provider value={{
      getViewOne
    }}>
      {children}
    </DashContext.Provider>
  );
};

// Hook para usar o contexto
export const useDash = () => {
  return useContext(DashContext);
};