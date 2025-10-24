'use client';

import { useState,useEffect } from "react";
import { Squares2X2Icon , CodeBracketIcon , DocumentTextIcon , UserCircleIcon} from "@heroicons/react/24/outline";
import { GearSixIcon , UsersIcon , ShieldCheckIcon , BrainIcon , CalendarIcon } from "@phosphor-icons/react";
import { Sidebar , Menu, MenuItem , SubMenu } from "react-pro-sidebar";
import { getcalendarlogic } from "./logic";
import { useRolesLogic } from "../roles/logic";
import { Dialog ,DialogOverlay, DialogTitle , DialogClose , DialogContent , DialogDescription , DialogFooter ,DialogHeader} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import googleapi from './googlelogic';

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';



import styling from "./page.module.css";
export default function CalendarPage() {
     const {gotoDashboard,isDark,fetchEvents,createEvent,deleteEvent,updateEvent} = getcalendarlogic();
     const { fetchRoleEvents } = useRolesLogic();
    const [collapsed, setCollapsed] = useState(false);
    const [events, setEvents] = useState([]);
    const [dialogOpen , setDialogOpen] = useState(false);
    const [mode , setMode] = useState('create');
    const [currentEvent, setCurrentEvent] = useState(null)
  const [formData, setFormData] = useState({ title: '', startDate: '', endDate: '' })

    async function loadEvents() {
      try {
    const eventsFromDb = await fetchEvents()
    console.log(eventsFromDb);
    const formatted = eventsFromDb.map(ev => ({
      id: ev.id,
      title: ev.title,
      start: ev.startDate,
      end: ev.endDate
    }));
    setEvents(formatted);
  } catch (err) {
    console.error(err);
  }
}

  useEffect(() => {
    loadEvents()
  }, []);

  const handleDateClick = (info) => {
  setMode('create')
  setCurrentEvent(null)

  const toDatetimeLocal = (dateStr) => {
    const d = new Date(dateStr);
    const pad = (n) => n.toString().padStart(2, '0');
    const tzOffset = d.getTimezoneOffset() * 60000;
    const local = new Date(d.getTime() - tzOffset);
    return `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}`;
  };

  const localDate = toDatetimeLocal(info.date)
  setFormData({ title: '', startDate: localDate, endDate: localDate })
  setDialogOpen(true)
}

  const handleEventClick = (clickInfo) => {
  setMode('edit')
  setCurrentEvent(clickInfo.event)

  const toDatetimeLocal = (date) => {
    const d = new Date(date);
    const pad = (n) => n.toString().padStart(2, '0');
    const tzOffset = d.getTimezoneOffset() * 60000;
    const local = new Date(d.getTime() - tzOffset);
    return `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}`;
  };

  setFormData({
    title: clickInfo.event.title,
    startDate: toDatetimeLocal(clickInfo.event.start),
    endDate: clickInfo.event.end ? toDatetimeLocal(clickInfo.event.end) : toDatetimeLocal(clickInfo.event.start)
  })

  setDialogOpen(true)
}

  const onChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
  e.preventDefault()

  const payload = {
    ...formData,
    startDate: new Date(formData.startDate).toISOString(),
    endDate: new Date(formData.endDate).toISOString()
  }

  if (mode === 'create') {
    await createEvent(payload)
  } else if (mode === 'edit') {
    await updateEvent(currentEvent.id, payload)
  }

  await loadEvents()
  setDialogOpen(false)
}

  const handleDelete = async () => {
    if (currentEvent) {
      await deleteEvent(currentEvent.id)
      await loadEvents()
      setDialogOpen(false)
    }
  }



    /* const [events, setEvents] = useState([]);

  useEffect(() => {
    async function loadEvents() {
      try {
        const googleEvents = await googleapi.fetchGoogleCalendarEvents();
        if(!googleEvents) return;

        const mappedEvents = googleEvents.map(e => ({
          id: e.id,
          title: e.summary || "No Title",
          start: e.start?.dateTime || e.start?.date,
          end: e.end?.dateTime || e.end?.date,
          allDay: !!e.start?.date,
        }));

        setEvents(mappedEvents);
      } catch (error) {
        console.error("Failed to load Google Calendar events:", error);
      }
    }

    loadEvents();
  }, []);

  async function handleDateClick(arg) {
  const summary = window.prompt('Enter event title:');
  if (!summary) return;

  let startTime = window.prompt('Enter start time (HH:mm), or leave blank for all-day:');
  let endTime = null;

  if (startTime) {
    if (!startTime.includes(':')) startTime += ':00';
    else if (startTime.split(':').length === 2) startTime += ':00';

    endTime = window.prompt('Enter end time (HH:mm), or leave blank for 1 hour after start time:');
    if (!endTime) {
      const [hours, minutes] = startTime.split(':').map(Number);
      const endHour = (hours + 1) % 24;
      endTime = `${endHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
    } else {
      if (!endTime.includes(':')) endTime += ':00';
      else if (endTime.split(':').length === 2) endTime += ':00';
    }
  } else {
    startTime = "00:00:00";
    endTime = "23:59:59";
  }

  const eventData = {
    summary,
    startDate: arg.dateStr,
    startTime,
    endDate: arg.dateStr,
    endTime,
  };

  console.log('Sending event data:', eventData);

  try {
    const createdEvent = await googleapi.createGoogleCalendarEvent(eventData);
    setEvents(prevEvents => [
      ...prevEvents,
      {
        id: createdEvent.Id || Math.random().toString(),
        title: createdEvent.Summary || summary,
        start: createdEvent.Start?.DateTime || createdEvent.Start?.Date || arg.dateStr,
        end: createdEvent.End?.DateTime || createdEvent.End?.Date || arg.dateStr,
        allDay: !startTime || startTime === "00:00:00",
      },
    ]);
  } catch (error) {
    alert('Failed to create event: ' + error.message);
  }
}

async function handleEventClick(clickInfo) {
  const event = clickInfo.event;

  const action = window.prompt(
    `Event: "${event.title}"\nType "update" to change title or "delete" to remove this event.`,
    "update/delete"
  );

  if (!action) return;

  if (action.toLowerCase() === "delete") {
    try {
      await googleapi.deleteGoogleCalendarEvent(event.id);
      event.remove();
      setEvents(prev => prev.filter(e => e.id !== event.id));
    } catch (err) {
      alert("Failed to delete event: " + err.message);
    }
  } else if (action.toLowerCase() === "update") {
    const newTitle = window.prompt("Enter new title for the event:", event.title);
    if (!newTitle) return;

     const newStartInput = window.prompt(
      "Enter new start date/time (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss), leave blank to keep current:",
      event.startStr
    );
    const newEndInput = window.prompt(
      "Enter new end date/time (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss), leave blank to keep current:",
      event.endStr || event.startStr
    );

    function parseDateOrDateTime(input) {
      if (!input) return null;
      if (input.includes('T')) {
        const dt = new Date(input);
        if (isNaN(dt)) return null;
        return { dateTime: dt.toISOString() };
      } else {
        return { date: input };
      }
    }

    const updateData = {
      summary: newTitle,
      start: parseDateOrDateTime(newStartInput) || (event.startStr.includes('T')
        ? { dateTime: event.start.toISOString() }
        : { date: event.startStr }),
      end: parseDateOrDateTime(newEndInput) || (event.end
        ? (event.endStr.includes('T')
          ? { dateTime: event.end.toISOString() }
          : { date: event.endStr })
        : (event.startStr.includes('T')
          ? { dateTime: new Date(event.start.getTime() + 60 * 60 * 1000).toISOString() }
          : { date: event.startStr })),
    };

    try {
      const updatedEvent = await googleapi.updateGoogleCalendarEvent(event.id, updateData);
      event.setProp('title', updatedEvent.summary || newTitle);
      event.setStart(updatedEvent.start.dateTime || updatedEvent.start.date);
      event.setEnd(updatedEvent.end.dateTime || updatedEvent.end.date);
      setEvents(prev =>
        prev.map(e => e.id === event.id
          ? {
              ...e,
              title: updatedEvent.summary || newTitle,
              start: updatedEvent.start.dateTime || updatedEvent.start.date,
              end: updatedEvent.end.dateTime || updatedEvent.end.date,
            }
          : e
        )
      );
    } catch (err) {
      alert("Failed to update event: " + err.message);
    }
  }
}

*/



  return (
    <>
    <div className={`side ${styling.sidebar} ${collapsed ? styling.collapsed : ""}`}>
   <Sidebar
              rootStyles={{
                backgroundColor: "hsl(var(--background))",
                color: "hsl(var(--foreground))",
                position: "fixed",
                borderInlineEnd : "1px solid gray",
                height: "100%"
  
              }}
              collapsed={collapsed}>
                <div className={styling.collapseToggle}>
            <button onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '>>' : '<<'}
            </button>
            </div>
              <Menu
                rootStyles={{
                  backgroundColor: "hsl(var(--background))",
                  color: "hsl(var(--foreground))",
                }}
                menuItemStyles={{
                button: ({ level, active, disabled }) => ({
                fontSize: "0.85rem",
                height: "48px",
                backgroundColor: active
                ? isDark
                ? "rgba(255,255,255,0.1)"
                : "rgba(0,0,0,0.05)"
                : "transparent",
           "&:hover": {
              backgroundColor: isDark
           ? "rgba(255,255,255,0.15)"
           : "rgba(0,0,0,0.08)",
       },
     }),
    }}
  
              >
                <MenuItem onClick={gotoDashboard} className="sidething" icon={<Squares2X2Icon className="sideicons" />}>
                  Dashboard
                </MenuItem>
  
                <div className="submenu-group">
                  <MenuItem className="sidething submenu-item" icon={<CalendarIcon size={30}/>}
                  style={{
                    backgroundColor: "hsl(var(--background))",
                    color: "hsl(var(--foreground))",
                  }}>Calendar</MenuItem>
                </div>
  
                <MenuItem
                  style={{
                    opacity: "0.6",
                    fontWeight: "bold",
                    cursor: "default",
                    userSelect: "none",
                  }}
                  className="sidetitle"
                >
                  User
                </MenuItem>
  
                <SubMenu className="sidesubm" icon={<UserCircleIcon className="sideicons" />} label="Public Profile" />
                <SubMenu className="sidesubm" icon={<GearSixIcon size={30} className="sideicons" />} label="My Account" />
                <SubMenu className="sidesubm" icon={<UsersIcon size={30} className="sideicons" />} label="Network"/>
                <SubMenu className="sidesubm" icon={<ShieldCheckIcon size={30} className="sideicons" />} label="Authentication"/>
  
                <MenuItem
                  style={{
                    opacity: "0.6",
                    fontWeight: "bold",
                    cursor: "default",
                    userSelect: "none",
                  }}
                  className="sidetitle"
                >
                  Apps
                </MenuItem>
  
                <SubMenu className="sidesubm" icon={<UsersIcon size={30} className="sideicons" />} label="Store - Client" />
  
                <MenuItem
                  suffix={
                    <span
                      style={{
                        backgroundColor: "hsl(var(--background))",
                        color: "hsl(var(--foreground))",
                        border: "1px solid grey",
                        borderRadius: "5px",
                        padding: "2px 8px",
                      }}
                    >
                      Soon
                    </span>
                  }
                  className="sidething"
                  icon={<GearSixIcon size={30} className="sideicons" />}
                >
                  Store - Admin
                </MenuItem>
  
                <MenuItem
                  suffix={
                    <span
                      style={{
                        backgroundColor: "hsl(var(--background))",
                        color: "hsl(var(--foreground))",
                        border: "1px solid grey",
                        borderRadius: "5px",
                        padding: "2px 8px",
                      }}
                    >
                      Soon
                    </span>
                  }
                  className="sidething"
                  icon={<CodeBracketIcon className="sideicons" style={{ width: 30, height: 30 }} />}
                >
                  Store - Services
                </MenuItem>
  
                <MenuItem
                  suffix={
                    <span
                      style={{
                        backgroundColor: "hsl(var(--background))",
                        color: "hsl(var(--foreground))",
                        border: "1px solid grey",
                        borderRadius: "5px",
                        padding: "2px 8px",
                      }}
                    >
                      Soon
                    </span>
                  }
                  className="sidething"
                  icon={<BrainIcon size={30} className="sideicons" />}
                >
                  AI Prompt
                </MenuItem>
  
                <MenuItem
                  suffix={
                    <span
                      style={{
                        backgroundColor: "hsl(var(--background))",
                        color: "hsl(var(--foreground))",
                        border: "1px solid grey",
                        borderRadius: "5px",
                        padding: "2px 8px",
                      }}
                    >
                      Soon
                    </span>
                  }
                  className="sidething"
                  icon={<DocumentTextIcon className="sideicons" style={{ width: 30, height: 30 }} />}
                >
                  Invoice Generator
                </MenuItem>
              </Menu>
            </Sidebar>
</div>
<div className={styling.calendarwrapper}>
 <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
        }}
        editable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        nowIndicator={true}
        events={events}
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        height="auto"
      />

       <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
  <DialogContent className="fixed z-50 top-1/2 left-1/2 
    -translate-x-1/2 -translate-y-1/2 w-full max-w-md 
    rounded-lg bg-black p-6 shadow-lg">
          <form onSubmit={handleSubmit}>
            <DialogHeader className="flex justify-between items-center">
  <DialogTitle>{mode === "create" ? "Create Event" : "Edit Event"}</DialogTitle>
  <DialogClose asChild>
    <button
      aria-label="Close"
      className="text-gray-500 hover:text-gray-700 text-lg font-bold"
    >
      ×
    </button>
  </DialogClose>
</DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-1">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  name="startDate"
                  type="datetime-local"
                  value={formData.startDate}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  name="endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <DialogFooter className="flex justify-end gap-2">
  {mode === "edit" && (
    <Button variant="destructive" onClick={handleDelete}>
      Delete
    </Button>
  )}
  <Button type="submit">{mode === "create" ? "Create" : "Save"}</Button>
</DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
</div>
</>

 )
}
