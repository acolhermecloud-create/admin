import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { fetchWithErrorHandling } from "@/treatment/fetch";

const BankContext = createContext();
const apiUrl = process.env.NEXT_PUBLIC_API;

export const BankProvider = ({ children }) => {

  const { getToken } = useAuth();

  const getTransactions = async ({ statuses, types, page, pageSize }) => {
    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/bank/get/transaction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ statuses, types, page, pageSize })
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

  const updateTransaction = async (transactionId, status) => {
    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/bank/transaction/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ transactionId, status })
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

  const getBaasConfiguration = async () => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/bank/baas/get/configuration`, {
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

  const saveBaasConfiguration = async (analyseWithdraw, dailyWithdrawalLimitValue, dailyWithdrawalMinimumValue) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/bank/baas/set/configuration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user?.token}` },
      body: JSON.stringify({ analyseWithdraw, dailyWithdrawalLimitValue, dailyWithdrawalMinimumValue })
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

  const refund = async (transactionId) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/bank/transaction/refund/${transactionId}`, {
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

  return (
    <BankContext.Provider value={{
      getBaasConfiguration,
      saveBaasConfiguration,
      getTransactions,
      updateTransaction,
      refund
    }}>
      {children}
    </BankContext.Provider>
  );
};

// Hook para usar o contexto
export const useBank = () => {
  return useContext(BankContext);
};