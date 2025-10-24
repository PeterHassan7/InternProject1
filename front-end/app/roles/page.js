"use client";

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useRolesLogic } from "./logic";
import { getcalendarlogic } from "../calendar/logic";
import { PlusIcon , ArrowLeftIcon } from "@phosphor-icons/react";
import { Dialog , DialogContent , DialogTrigger , DialogHeader , DialogFooter , DialogDescription , DialogTitle , DialogOverlay } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
export default function RolesPage() {
  const {fetchRoles,updateUserRole , allPermissions,createRole , fetchAllRoles} = useRolesLogic();
  const {gotoDashboard} = getcalendarlogic();
  const [token,setToken]=useState(null);
  const [users, setUsers] = useState([]);
  const [allRoles , setAllRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rolesToUpdate, setRolesToUpdate] = useState({});
  const [currentUsername , setCurrentUsername] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  useEffect(() => {
    const savedToken = localStorage.getItem("token") || sessionStorage.getItem("token");
    setToken(savedToken);
  }, []);

  useEffect(() => {
    if (!token) return;
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      setCurrentUsername(decoded.unique_name || decoded.name || "");
    } catch (err) {
      console.error("Failed to decode token", err);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;

    const loadUsers = async () => {
      setLoading(true);
      try {
        const data = await fetchRoles();
        console.log("Fetched users:", data);
        setUsers(data);
        const rolesdata = await fetchAllRoles();
        setAllRoles(rolesdata);
      } catch (err) {
        toast.error(err.message || "Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [token]);

  const handleSave = async (userId) => {
    const newRole = rolesToUpdate[userId] || users.find(u => u.id === userId)?.role;
    try {
      await updateUserRole(userId, newRole, token);
      toast.success("Role updated");
      const data = await fetchRoles();
      setUsers(data);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Error updating role");
    }
  };
 
  const handleCreateRole = async () => {
    if (!newRoleName) {
      toast.error("Role name cannot be empty");
      return;
    }

    const permissionIds = selectedPermissions.map(p => p.id);


    try {
      await createRole(newRoleName, permissionIds);
      toast.success("Role created successfully");
      setDialogOpen(false);
      setNewRoleName("");
      setSelectedPermissions([]);
      if (token) {
        const data = await fetchRoles();
        setUsers(data);
      }
    } catch (err) {
      toast.error(err.message || "Failed to create role");
    }
  };

     return (
    <div className="p-6">
      <h1 className="flex items-center  gap-2 text-xl font-bold mb-4"><ArrowLeftIcon cursor="pointer" onClick={gotoDashboard} size={25} weight="bold"/>Roles Management</h1>
      <div className="fixed top-4 right-4 z-50">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        <DialogTrigger asChild>
          <Button className="flex items-center gap-2 border-2 border-gray-500 rounded-md px-4 py-2">Create New Role <PlusIcon weight="bold" /></Button>
        </DialogTrigger>
        <DialogContent
    className="sm:max-w-[450px] h-[450px] fixed top-1/2 left-1/2 
            -translate-x-1/2 -translate-y-1/2 flex flex-col 
            bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg z-50"
  >
          <DialogHeader>
            <DialogTitle>Create New Role</DialogTitle>
            <DialogDescription>
              Enter role name and select permissions
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Input
              placeholder="Role Name"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="px-3 py-2"
            />

            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border p-2 rounded">
  {allPermissions.map((perm) => (
    <label key={perm.id} className="flex items-center gap-2 border border-gray-300 rounded px-2 py-1">
      <Checkbox
        checked={selectedPermissions.some(p => p.id === perm.id)}
        onCheckedChange={(checked) => {
          const isChecked = checked === true;
          if (isChecked)
            setSelectedPermissions([...selectedPermissions, perm]);
          else
            setSelectedPermissions(
              selectedPermissions.filter((p) => p.id !== perm.id)
            );
        }}
      />
      <span>{perm.name}</span>
    </label>
  ))}
</div>

          </div>

          <DialogFooter>
            <Button onClick={handleCreateRole}>Save Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
      <table className="w-full border">
        <thead>
          <tr>
            <th className="border p-2">Username</th>
            <th className="border p-2">Current Role</th>
            <th className="border p-2">Change Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u, index) => (
  <tr key={u.Id ?? index}>
    <td className="border p-2">{u.username}</td>
    <td className="border p-2">{u.role}</td>
    <td className="border p-2">
      {allRoles.length > 0 ? (
      <select
        value={rolesToUpdate[u.id] ?? u.role ?? ""} // use role string directly
        onChange={(e) =>
          setRolesToUpdate((prev) => ({
            ...prev,
            [u.id]: e.target.value // only updates this user
          }))
        }
        disabled={u.username === currentUsername}
        className="border rounded px-1 py-0.5 bg-[hsl(var(--background))] text-[var(--foreground)]"

      >
        <option value="">Select role</option>
        {allRoles.map((role) => (
          <option key={role.id} value={role.name}>
            {role.name}
          </option>
        ))}
      </select>
    ) : (
      <p>Loading roles...</p>
    )}

      <button
        className="ml-2 px-2 py-1 bg-blue-500 text-white rounded"
        onClick={() => handleSave(u.id)}
        disabled={u.username === currentUsername}
      >
        Save
      </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 p-4 border-t">
    <h2 className="font-bold mb-2">⚠️Role Disclaimer: Currently, the calendar is the only feature implemented. Below are the system default roles and their current permissions:</h2>
    <ul className="list-disc list-inside text-sm">
      <li><strong>Admin:</strong> Create, update, delete events; see all events; approve/reject all events</li>
      <li><strong>Event Moderator:</strong> Accept/Reject staff events</li>
      <li><strong>Staff:</strong> Create, update, and see own events</li>
      <li><strong>Viewer/Guest:</strong> View accepted events only</li>
    </ul>
  </div>
    </div>
  );
}
