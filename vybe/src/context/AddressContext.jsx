import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../api/client";
import { useAuth } from "./AuthContext";

const AddressContext = createContext(null);

export function AddressProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    if (!isAuthenticated) {
      setAddresses([]);
      return;
    }
    setLoading(true);
    api
      .listAddresses()
      .then(setAddresses)
      .catch(() => setAddresses([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addAddress = async (addr) => {
    const newAddr = await api.addAddress(addr);
    setAddresses((prev) => [...prev, newAddr]);
    return newAddr;
  };

  const removeAddress = async (id) => {
    await api.removeAddress(id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <AddressContext.Provider value={{ addresses, loading, addAddress, removeAddress }}>
      {children}
    </AddressContext.Provider>
  );
}

export function useAddresses() {
  const ctx = useContext(AddressContext);
  if (!ctx) throw new Error("useAddresses must be used within AddressProvider");
  return ctx;
}
