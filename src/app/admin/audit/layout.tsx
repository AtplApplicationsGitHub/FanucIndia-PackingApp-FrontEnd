"use client";

import { useEffect, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

import { Box } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";

import AdminDashboardHeader, {
  type ViewType,
} from "@/app/admin/components/dashboard/Header";

const AUDIT_ROUTES: Record<string, string> = {
  audit_planning: "/admin/audit/planning",
  audit_ibd: "/admin/audit/ibd",
  audit_rfid_print: "/admin/audit/rfid-print",
};

export default function AuditLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [userName, setUserName] = useState("");

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      setUserName(user.name || "");
    } catch {
      setUserName("");
    }
  }, []);
  const selected = (
    pathname.includes("/rfid-print")
      ? "audit_rfid_print"
      : pathname.includes("/ibd")
        ? "audit_ibd"
        : "audit_planning"
  ) as ViewType;

  const setView: Dispatch<SetStateAction<ViewType>> = (next) => {
    const value = typeof next === "function" ? next(selected) : next;

    router.push(AUDIT_ROUTES[value] || `/admin/dashboard?view=${value}`);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <AdminDashboardHeader
        userName={userName}
        view={selected}
        setView={setView}
        showBackButton
      />

      <Box
        component="main"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          width: "100%",
          px: 0,
          pt: 2,
          pb: 2,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
