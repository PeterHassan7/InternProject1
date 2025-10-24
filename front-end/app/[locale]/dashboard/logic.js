"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useRouter , usePathname } from "next/navigation";

export function useAuthLogic() {
  const [username, setUsername] = useState("");
  const [role , setRole] = useState("");
  const [userId , setUserId] = useState(null);
  const [profilePic , setProfilePic] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = pathname.split("/")[1];

  useEffect(() => {
    async function checkAndRefreshToken() {
      let token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const refreshToken = localStorage.getItem("refreshToken") || sessionStorage.getItem("refreshToken");

      if (!token) {
        router.replace("/auth");
        return;
      }

      try {
        const decoded = jwtDecode(token);
        const isExpired = decoded.exp * 1000 < Date.now();

        if (isExpired && refreshToken) {
          const res = await fetch("http://localhost:5057/api/user/refresh-token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
          });

          if (!res.ok) throw new Error("Refresh failed");

          const data = await res.json();
          token = data.token;

          if (localStorage.getItem("token")) {
            localStorage.setItem("token", data.token);
            if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken);
          } else {
            sessionStorage.setItem("token", data.token);
            if (data.refreshToken) sessionStorage.setItem("refreshToken", data.refreshToken);
          }
        }

        const decodedToken = jwtDecode(token);
        setUsername(decodedToken.unique_name || decodedToken.name || "");
        setRole(decodedToken.role || "");
        setUserId(decodedToken.nameid || decodedToken["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"]);
        
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("refreshToken");
        router.replace("/auth");
      }
    }

    checkAndRefreshToken();
  }, [router]);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    router.replace("/auth");
  }

 const getInitialDark = () => {
  if (typeof window === "undefined") return false;
  if (localStorage.theme === "dark") return true;
  if (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches) return true;
  return false;
};

const [isDark, setIsDark] = useState(getInitialDark);

useEffect(() => {
  if (isDark) {
    document.documentElement.classList.add("dark");
    localStorage.theme = "dark";
  } else {
    document.documentElement.classList.remove("dark");
    localStorage.theme = "light";
  }
}, [isDark]);

function toggleDarkMode() {
  setIsDark(prev => !prev);
}

function sortTeams(teams, sortConfig) {
  if (!sortConfig.key) return teams;

  return [...teams].sort((a, b) => {
    const valueA = a[sortConfig.key];
    const valueB = b[sortConfig.key];

    if (sortConfig.key === "modified") {
      return sortConfig.direction === "asc"
        ? new Date(valueA) - new Date(valueB)
        : new Date(valueB) - new Date(valueA);
    }

    if (typeof valueA === "number") {
      return sortConfig.direction === "asc" ? valueA - valueB : valueB - valueA;
    }

    return sortConfig.direction === "asc"
      ? valueA.localeCompare(valueB)
      : valueB.localeCompare(valueA);
  });
}

function switchLocale() {
  const segments = pathname.split('/');
  const newLocale = currentLocale === 'en' ? 'ar' : 'en';
  segments[1] = newLocale;
  const newPath = segments.join('/');

  router.push(newPath);
}

async function deleteAccount() {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if(!token) return null;

    const res= await fetch("http://localhost:5057/api/user/me" , {
      method: "DELETE",
      headers : {
        "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      },
    });

    if(!res.ok){
      const errorData = await res.json();
      throw new Error(errorData.message || "Failed to Delete Account");
    }

    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    return res.json();
}

 async function fetchProfilePic() {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) return null;

  try {
    const res = await fetch(`http://localhost:5057/api/profile/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) return null;

    const data = await res.json();
    setProfilePic(data.fileName ? `http://localhost:5057/profilepics/${data.fileName}` : null);
    return data;
  } catch (err) {
    console.error("Error fetching profile pic:", err);
    return null;
  }
}


  async function uploadProfilePic(file) {
    if (!file || !userId) return null;

    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) return null;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`http://localhost:5057/api/profile/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err);
      }

      const data = await res.json();
      // update state to show new pic immediately
      setProfilePic(`http://localhost:5057/profilepics/${data.fileName}`);
      return data;
    } catch (err) {
      console.error("Error uploading profile pic:", err);
      return null;
    }
  }

function gotoDashboard(){
  router.push('/dashboard')
}

function gotoCalendar(){
  router.push('/calendar')
}

function gotoRoles(){
  router.push('/roles')
}


  return { username,role,userId, logout , isDark , toggleDarkMode ,sortTeams , currentLocale , switchLocale , gotoCalendar, gotoDashboard , gotoRoles,fetchProfilePic,uploadProfilePic , deleteAccount};
}
