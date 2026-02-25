import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { fetchWithErrorHandling } from "@/treatment/fetch";

const SystemContext = createContext();
const apiUrl = process.env.NEXT_PUBLIC_API;

export const SystemProvider = ({ children }) => {

  const { getToken } = useAuth();

  const getConfiguration = async () => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/get/configuration`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` }
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      const data = await response.json();
      return { status: true, data };
    }
    else return { status: false, data: await response.text() };
  }

  const saveConfiguration = async (pix, card, tryToGenerateCashInInOtherAcquirers) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/set/configuration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ pix, card, tryToGenerateCashInInOtherAcquirers })
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      return { status: true };
    }
    else return { status: false, data: await response.text() };
  }

  const getTransfeeraConfiguration = async () => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/get/transfeera/configuration`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` }
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      const data = await response.json();
      return { status: true, data };
    }
    else return { status: false, data: await response.text() };
  }

  const getReflowConfiguration = async () => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/get/reflow/configuration`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` }
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      const data = await response.json();
      return { status: true, data };
    }
    else return { status: false, data: await response.text() };
  }

  const getReflowV2Configuration = async () => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/get/reflow-v2/configuration`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` }
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      const data = await response.json();
      return { status: true, data };
    }
    else return { status: false, data: await response.text() };
  }

  const getBloobankConfiguration = async () => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/get/bloobank/configuration`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` }
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      const data = await response.json();
      return { status: true, data };
    }
    else return { status: false, data: await response.text() };
  }

  const updateReflowFees = async (fixed, variable) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/update/reflow/configuration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ fixed, variable })
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      return { status: true };
    }
    else return { status: false, data: await response.text() };
  }

  const updateReflowV2Fees = async (fixed, variable) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/update/reflow-v2/configuration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ fixed, variable })
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      return { status: true };
    }
    else return { status: false, data: await response.text() };
  }

  const updateBloobankFees = async (fixed, variable) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/update/bloobank/configuration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ fixed, variable })
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      return { status: true };
    }
    else return { status: false, data: await response.text() };
  }

  const updateTransfeeraAcquirerFees = async (fixed, variable) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/system/update/transfeera/acquirer/configuration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ fixed, variable, baasFixed: 0, baasVariable: 0 })
    });

    if (response.status === 401) {
      toast.error('Faça o login novamente');
      router.push("/login"); // Redireciona para o login se o token estiver inválido
      return { status: false };
    }

    if (response.ok) {
      return { status: true };
    }
    else return { status: false, data: await response.text() };
  }

  return (
    <SystemContext.Provider value={{
      getConfiguration,
      saveConfiguration,
      getTransfeeraConfiguration,
      getReflowConfiguration,
      getReflowV2Configuration,
      getBloobankConfiguration,
      updateReflowFees,
      updateReflowV2Fees,
      updateBloobankFees,
      updateTransfeeraAcquirerFees
    }}>
      {children}
    </SystemContext.Provider>
  );
};

// Hook para usar o contexto
export const useSystem = () => {
  return useContext(SystemContext);
};