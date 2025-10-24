import { useState , useEffect } from "react";
import { useRouter } from "next/navigation";

export function getcalendarlogic(){
    const router=useRouter();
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

function gotoDashboard(){
  router.push('/en/dashboard')
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

async function fetchEvents(){
  try{
    const res=await fetch('http://localhost:5057/api/events',{
      method: 'GET',
      headers: getAuthHeaders()
    })
    if(!res.ok){
      const errorData = await res.json();
      throw new Error(errorData.message || "Failed to fetch");
    }
    return await res.json();
  } catch(error){
    console.error('Error in fetchEvents:', error);
    throw error;
  }
}

async function createEvent(eventData) {
  try {
    const res = await fetch('http://localhost:5057/api/events', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(eventData)
    });

    if (!res.ok) {
  let errorMessage = "Failed to create event";
  try {
    const errorData = await res.json();
    errorMessage = errorData.message || errorMessage;
  } catch (err) {
    console.warn("Failed to parse JSON error:", err);
  }
  throw new Error(errorMessage);
}


    return await res.json();
  } catch (error) {
    console.error('Error in createEvent:', error);
    throw error;
  }
}

async function updateEvent(id, updatedEventData) {
  try {
    const res = await fetch(`http://localhost:5057/api/events/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updatedEventData)
    });

    if (!res.ok) {
      let errorData = {};
      try {
        errorData = await res.json();
      } catch (_) {}
      throw new Error(errorData.message || "Failed to update event");
    }

    return true;
  } catch (error) {
    console.error('Error in updateEvent:', error);
    throw error;
  }
}

async function deleteEvent(id) {
  try {
    const res = await fetch(`http://localhost:5057/api/events/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      let errorData = {};
      try { errorData = await res.json(); } catch (_) {} // ignore empty response
      throw new Error(errorData.message || "Failed to delete event");
    }

    return true;
  } catch (error) {
    console.error('Error in deleteEvent:', error);
    throw error;
  }
}



return {getInitialDark , toggleDarkMode,gotoDashboard,fetchEvents,createEvent,deleteEvent,updateEvent,getAuthHeaders}
}