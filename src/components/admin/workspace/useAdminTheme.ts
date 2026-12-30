import { useEffect } from "react";
let users = 0;
export function useAdminTheme() {
  useEffect(() => {
    users++;
    document.documentElement.classList.add("pqoq-admin-theme");
    return () => {
      users--;
      if (!users) document.documentElement.classList.remove("pqoq-admin-theme");
    };
  }, []);
}
