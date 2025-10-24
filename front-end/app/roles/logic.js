import { useAuthLogic } from "../[locale]/dashboard/logic";
import { getcalendarlogic } from "../calendar/logic";
import { useState , useEffect } from "react";

export function useRolesLogic() {
    const {username , role, userId} = useAuthLogic();
    const {fetchEvents , createEvent , deleteEvent , updateEvent} = getcalendarlogic();
    const [permissions, setPermissions] = useState([]);

    const token = typeof window !== "undefined"
    ? localStorage.getItem("token") || sessionStorage.getItem("token")
    : null;
 
    const fetchUserPermissions = async () => {
    const res = await fetch("http://localhost:5057/api/role/all", {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch roles with permissions");
    const rolesWithPerms = await res.json();
    const myRole = rolesWithPerms.find(r => r.Name === role);
    if (myRole) setPermissions(myRole.Permissions);
  };

  useEffect(() => {
    if (role) fetchUserPermissions();
  }, [role]);

  const fetchRoleEvents = async () => {
    const events = await fetchEvents();
    if (permissions.includes("ViewAllEvents")) return events;
    if (permissions.includes("ViewStaffEvents")) {
      const staffIds = events
        .filter(e => e.userId !== userId) // basic filter for staff events
        .map(e => e.userId);
      return events.filter(e => e.userId === userId || staffIds.includes(e.userId));
    }
    if (permissions.includes("ViewAcceptedEvents")) {
      return events.filter(e => e.status === "Accepted");
    }
    // default: own events only
    return events.filter(e => e.userId === userId);
  };

  const canCreate = permissions.includes("CreateEvent");
  const canEdit = permissions.includes("EditEvent");
  const canDelete = permissions.includes("DeleteEvent");
  const canApprove = permissions.includes("ApproveEvent");
  const isAdmin = role === "Admin";
  const isStaff = role === "Staff";
  const isViewer = role === "Viewer"; 
  const allPermissions = [
  { id: 1, name: "CreateEvent" },
  { id: 2, name: "EditEvent" },
  { id: 3, name: "DeleteEvent" },
  { id: 4, name: "ApproveEvent" },
  { id: 5, name: "ViewAllEvents" },
  { id: 6, name: "ViewStaffEvents" },
  { id: 7, name: "ViewAcceptedEvents" }
];



const fetchRoles = async () => {
  const res = await fetch("http://localhost:5057/api/role", {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error("Failed to fetch roles");

  const users = await res.json();
  return users.map(u => ({
    ...u,
    role: u.role || "N/A" // fallback if no role assigned
  }));
};

const fetchAllRoles = async () => {
  const res = await fetch("http://localhost:5057/api/role/all", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch roles");
  }

  return res.json(); // returns array of roles
};



const updateUserRole = async (targetUserId, newRole) => {
  const res = await fetch(`http://localhost:5057/api/role/${targetUserId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ userRole: newRole }) // matches RoleChangeRequest
  });

  if (!res.ok) throw new Error("Failed to update role");
  return res;
};

const createRole = async (name, permissionIds) => {
    const res = await fetch("http://localhost:5057/api/role", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name, permissionIds })
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Failed to create role: ${errorText}`);
    }

    const role = await res.json();
    return role; // returns the created role object
  };

  return {
    username,
    role,
    userId,
    isAdmin,
    isStaff,
    isViewer,
    canCreate,
    canEdit,
    canDelete,
    canApprove,
    fetchRoleEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    fetchRoles,
    updateUserRole,
    allPermissions,
    createRole,
    fetchAllRoles
  };
}