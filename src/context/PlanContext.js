import { createContext, useState, useContext } from "react";
import { useAuth } from "./AuthContext";
import { fetchWithErrorHandling } from "@/treatment/fetch";

const PlanContext = createContext();
const apiUrl = process.env.NEXT_PUBLIC_API;

export const PlanProvider = ({ children }) => {

  const { getToken } = useAuth();

  const handleGetPlans = async (page, pageSize) => {

    const user = getToken();

    const response = await fetchWithErrorHandling(`${apiUrl}/plan/list/${page}/${pageSize}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` }
    });

    const data = await response.json();
    if (response.ok) return { status: true, data };
    else return { status: false, data };
  }

  const updatePlan = async (id, {title, description, benefits, percentToBeCharged, fixedRate, needApproval,
    'default': isDefault, active}
  ) => {

    const user = getToken();

    const payload = {
      id,
      title,
      description,
      benefits,
      percentToBeCharged,
      fixedRate,
      needApproval,
      default: isDefault,
      active
    }
    console.log(payload)

    const response = await fetchWithErrorHandling(`${apiUrl}/plan/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify(payload)
    });


    if (response.ok) return { status: true };
    else {
      const data = await response.json();
      return { status: false, data };
    }
  }

  return (
    <PlanContext.Provider value={{
      handleGetPlans,
      updatePlan
    }}>
      {children}
    </PlanContext.Provider>
  );
};

// Hook para usar o contexto
export const usePlan = () => {
  return useContext(PlanContext);
};