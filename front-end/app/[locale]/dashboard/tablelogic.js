import { getcalendarlogic } from "../../calendar/logic";
import { useEffect, useState, useMemo } from "react";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from "@/components/ui/table";
import { SortAscendingIcon, SortDescendingIcon, CheckCircleIcon, XCircleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

export function EventsTable({ currentLocale, styles , role }) {
  const { fetchEvents, getAuthHeaders } = getcalendarlogic();
  const [events, setEvents] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "title", direction: "asc" });
  const t = useTranslations("dynamictable");

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await fetchEvents();
        const formatted = data.map(ev => ({
          id: ev.id,
          title: ev.title,
          start: new Date(ev.startDate),
          end: new Date(ev.endDate),
          status: ev.status || "Pending",
          issuer : ev.createdBy || "-"
        }));
        setEvents(formatted);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      }
    }
    loadEvents();
  }, []);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
  };

  const sortedEvents = useMemo(() => {
    const sorted = [...events];
    if (sortConfig.key === "title") {
      sorted.sort((a, b) =>
        sortConfig.direction === "asc" ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
      );
    } else if (sortConfig.key === "start") {
      sorted.sort((a, b) =>
        sortConfig.direction === "asc" ? new Date(a.start) - new Date(b.start) : new Date(b.start) - new Date(a.start)
      );
    } else if (sortConfig.key === "end") {
      sorted.sort((a, b) =>
        sortConfig.direction === "asc" ? new Date(a.end) - new Date(b.end) : new Date(b.end) - new Date(a.end)
      );
    } else if (sortConfig.key === "issuer") {
    sorted.sort((a, b) =>
      sortConfig.direction === "asc" ? a.issuer.localeCompare(b.issuer) : b.issuer.localeCompare(a.issuer)
    );
  }
    return sorted;
  }, [events, sortConfig]);

  const handleAction = async (id, action) => {
  try {
    if (!id) {
      console.error("Invalid event ID:", id);
      return;
    }

    const url = `http://localhost:5057/api/events/${id}/status`;

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ status: action }),
    });

    const text = await res.text();
    if (!res.ok) throw new Error(`Failed to update status: ${res.status}`);

    setEvents(prev => prev.map(ev => (ev.id === id ? { ...ev, status: action } : ev)));
  } catch (err) {
    console.error("Error updating event status:", err);
  }
};


  return (
   <Table className={styles.table}>
  <TableHeader className={styles.tableHeader}>
    <TableRow className={styles.tableRow}>
      {[
        { key: "title", label: "teamtitle" },
        { key: "start", label: "start" },
        { key: "end", label: "end" },
        { key: "issuer", label: "issuer" },
      ].map(({ key, label }) => (
        <TableHead
          key={key}
          className={styles.tableHead}
          style={{ cursor: "pointer" }}
          onClick={() => handleSort(key)}
        >
          {t(label)}
          {sortConfig.key === key && (
            sortConfig.direction === "asc" ? 
            <SortAscendingIcon size={16} /> : 
            <SortDescendingIcon size={16} />
          )}
        </TableHead>
      ))}

      <TableHead className={styles.tableHead}>
        {role === "Admin" ? t("actions") : t("status")}
      </TableHead>
    </TableRow>
  </TableHeader>

  <TableBody className={styles.tableBody}>
    {sortedEvents.map((event) => {
      const formattedStart = new Intl.DateTimeFormat(currentLocale, { 
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      }).format(new Date(event.start));

      const formattedEnd = new Intl.DateTimeFormat(currentLocale, { 
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      }).format(new Date(event.end));

      return (
        <TableRow key={event.id} className={styles.tableRow}>
          <TableCell className={styles.tableCell}>{event.title}</TableCell>
          <TableCell className={styles.tableCell}>{formattedStart}</TableCell>
          <TableCell className={styles.tableCell}>{formattedEnd}</TableCell>
          <TableCell className={styles.tableCell}>{event.issuer}</TableCell>
          <TableCell className={styles.tableCell}>
            {role === "Admin" || role === "EventModerator" ? (
              event.status === "Accepted" ? (
                <div className="border border-green-500 text-green-500 px-2 py-1 rounded text-center">
                  {t("accepted")}
                </div>
              ) : event.status === "Rejected" ? (
                <div className="border border-red-500 text-red-500 px-2 py-1 rounded text-center">
                  {t("rejected")}
                </div>
              ) : (
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button onClick={() => handleAction(event.id, "Accepted")}>
                    <CheckCircleIcon size={24} weight="bold" className="text-green-500" />
                  </button>
                  <button onClick={() => handleAction(event.id, "Rejected")}>
                    <XCircleIcon size={24} weight="bold" className="text-red-500" />
                  </button>
                </div>
              )
            ) : (
              <div
                className={`px-2 py-1 rounded text-center ${
                  event.status === "Accepted"
                    ? "border border-green-500 text-green-500"
                    : event.status === "Rejected"
                    ? "border border-red-500 text-red-500"
                    : "border border-yellow-500 text-yellow-500"
                }`}
              >
                {t(event.status?.toLowerCase() || "pending")}
              </div>
            )}
          </TableCell>
        </TableRow>
      );
    })}
  </TableBody>
</Table>

  );
}
