"use client";

import React, { createContext, useContext, useState } from "react";

export type UserRole = "admin" | "officer" | "approver" | "vendor";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orgName?: string;
}

interface RoleContextType {
  role: UserRole;
  user: MockUser;
  switchRole: (newRole: UserRole) => void;
  mockUsers: Record<UserRole, MockUser>;
}

const mockUsers: Record<UserRole, MockUser> = {
  admin: {
    id: "user-admin",
    name: "Alex Rivera",
    email: "admin@vendorbridge.com",
    role: "admin",
    orgName: "VendorBridge Corp",
  },
  officer: {
    id: "user-officer",
    name: "Dhruv Patel",
    email: "officer@vendorbridge.com",
    role: "officer",
    orgName: "VendorBridge Corp",
  },
  approver: {
    id: "user-approver",
    name: "Sarah Jenkins",
    email: "approver@vendorbridge.com",
    role: "approver",
    orgName: "VendorBridge Corp",
  },
  vendor: {
    id: "user-vendor",
    name: "Acme Industrial",
    email: "portal@acme.com",
    role: "vendor",
    orgName: "Acme Supplies Ltd",
  },
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("officer"); // default to officer

  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
  };

  const user = mockUsers[role];

  return (
    <RoleContext.Provider value={{ role, user, switchRole, mockUsers }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
