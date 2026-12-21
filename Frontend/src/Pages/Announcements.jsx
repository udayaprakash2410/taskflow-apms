
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  DollarSign,
  Edit3,
  Info,
  Megaphone,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { useWorkspace } from "../Context/WorkspaceContext";
import { API_URL } from "../config/api";

const announcementsApiUrl = `${API_URL}/announcements`;

// ======================================================
// TYPES
// ======================================================

const announcementTypes = [
  "General Information",
  "Meeting",
  "Holiday",
  "Salary / Payroll",
  "Office Notice",
  "Policy Update",
  "Training",
  "Event",
  "Urgent Notice",
];

const priorities = ["Normal", "Important", "Urgent"];

// ======================================================
// HELPERS
// ======================================================

async function readJsonResponse(response) {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    const preview = text.slice(0, 180).replace(/\s+/g, " ");

    throw new Error(
      `The server returned a non-JSON response (HTTP ${response.status}): ${preview}`
    );
  }
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getTypeIcon(type) {
  switch (type) {
    case "Meeting":
    case "Holiday":
      return CalendarDays;

    case "Salary / Payroll":
      return DollarSign;

    case "Urgent Notice":
      return Bell;

    case "Training":
      return Users;

    default:
      return Megaphone;
  }
}

function getTypeStyle(type) {
  switch (type) {
    case "Meeting":
      return "bg-violet-50 text-violet-700";

    case "Holiday":
      return "bg-green-50 text-green-700";

    case "Salary / Payroll":
      return "bg-emerald-50 text-emerald-700";

    case "Urgent Notice":
      return "bg-red-50 text-red-700";

    case "Training":
      return "bg-blue-50 text-blue-700";

    case "Policy Update":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getPriorityStyle(priority) {
  switch (priority) {
    case "Urgent":
      return "bg-red-50 text-red-600";

    case "Important":
      return "bg-orange-50 text-orange-600";

    default:
      return "bg-slate-100 text-slate-500";
  }
}

// ======================================================
// INITIAL FORM
// ======================================================

const initialForm = {
  title: "",
  message: "",
  type: "General Information",
  priority: "Normal",
  audienceType: "all-employees",
  recipients: [],
  meetingDate: "",
  startTime: "",
  endTime: "",
  meetingMode: "Virtual",
  meetingLink: "",
  location: "",
  relatedProject: "",
};

// ======================================================
// COMPONENT
// ======================================================

export default function Announcements() {
  const { role, token, currentUser } = useWorkspace();

  const [announcements, setAnnouncements] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState(null);

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [form, setForm] = useState(initialForm);

  // ====================================================
  // FETCH ANNOUNCEMENTS
  // ====================================================

  const fetchAnnouncements = useCallback(() =>
    Promise.resolve().then(async () => {
      try {
      const response = await fetch(announcementsApiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await readJsonResponse(response);
      setError("");

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to load announcements."
        );
      }

      const announcementList = Array.isArray(data)
        ? data
        : Array.isArray(data?.announcements)
          ? data.announcements
          : null;

      if (!announcementList) {
        throw new Error(
          "Unexpected announcements response. Check the GET /api/announcements backend route."
        );
      }

      setAnnouncements(announcementList);
    } catch (error) {
      console.error(error);

      setError(
        error.message || "Failed to load announcements."
      );
      } finally {
        setLoading(false);
      }
    }),
  [token]);

  // ====================================================
  // FETCH EMPLOYEES
  // ====================================================

  const fetchEmployees = useCallback(async () => {
    if (role !== "hr") return;

    try {
      const response = await fetch(
        `${API_URL}/users/employees`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readJsonResponse(response);

      if (response.ok) {
        setEmployees(
          Array.isArray(data)
            ? data
            : data?.employees || []
        );
      }
    } catch (error) {
      console.error("Employees fetch error:", error);
    }
  }, [role, token]);

  // ====================================================
  // FETCH PROJECTS
  // ====================================================

  const fetchProjects = useCallback(async () => {
    try {
      const endpoint =
        role === "employee"
          ? `${API_URL}/projects/my`
          : `${API_URL}/projects`;

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await readJsonResponse(response);

      if (response.ok) {
        setProjects(
          Array.isArray(data)
            ? data
            : data?.projects || []
        );
      } else {
        console.error(
          "Projects request failed:",
          data?.message || response.statusText
        );
      }
    } catch (error) {
      console.error("Projects fetch error:", error);
    }
  }, [role, token]);

  useEffect(() => {
    if (!token) return;

    void Promise.resolve().then(() => {
      fetchAnnouncements();
      fetchEmployees();
      fetchProjects();
    });
  }, [token, role, fetchAnnouncements, fetchEmployees, fetchProjects]);

  const handleRefreshAnnouncements = () => {
    setLoading(true);
    setError("");
    fetchAnnouncements();
  };

  // ====================================================
  // FORM CHANGE
  // ====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ====================================================
  // EMPLOYEE CHECKBOX
  // ====================================================

  const handleEmployeeSelection = (employeeId) => {
    setForm((previous) => {
      const exists = previous.recipients.includes(employeeId);

      return {
        ...previous,
        recipients: exists
          ? previous.recipients.filter(
              (id) => id !== employeeId
            )
          : [...previous.recipients, employeeId],
      };
    });
  };

  // ====================================================
  // SELECT ALL EMPLOYEES
  // ====================================================

  const handleSelectAllEmployees = () => {
    setForm((previous) => ({
      ...previous,
      recipients:
        previous.recipients.length === employees.length
          ? []
          : employees.map((employee) => employee._id),
    }));
  };

  // ====================================================
  // OPEN CREATE
  // ====================================================

  const handleOpenCreate = () => {
    setEditingId(null);

    setForm({
      ...initialForm,
      audienceType:
        role === "manager" ? "hr" : "all-employees",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ====================================================
  // OPEN EDIT
  // ====================================================

  const handleOpenEdit = (announcement) => {
    const meeting = announcement.meeting || {};

    setEditingId(announcement._id);

    setForm({
      title: announcement.title || "",
      message: announcement.message || "",
      type: announcement.type || "General Information",
      priority: announcement.priority || "Normal",
      audienceType:
        announcement.audienceType || "all-employees",

      recipients:
        announcement.recipients?.map(
          (user) => user._id || user
        ) || [],

      meetingDate: meeting.date
        ? meeting.date.substring(0, 10)
        : "",

      startTime: meeting.startTime || "",
      endTime: meeting.endTime || "",
      meetingMode: meeting.mode || "Virtual",
      meetingLink: meeting.meetingLink || "",
      location: meeting.location || "",

      relatedProject:
        announcement.relatedProject?._id ||
        announcement.relatedProject ||
        "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ====================================================
  // CLOSE FORM
  // ====================================================

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  // ====================================================
  // SAVE ANNOUNCEMENT
  // ====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!form.title.trim() || !form.message.trim()) {
        throw new Error(
          "Please enter both the announcement title and message."
        );
      }

      if (
        form.audienceType === "selected-employees" &&
        form.recipients.length === 0
      ) {
        throw new Error("Please select at least one employee.");
      }

      const payload = {
        title: form.title.trim(),
        message: form.message.trim(),
        type: form.type,
        priority: form.priority,
        audienceType: form.audienceType,
        recipients: form.recipients,
        relatedProject: form.relatedProject || null,
      };

      if (form.type === "Meeting") {
        payload.meeting = {
          date: form.meetingDate || null,
          startTime: form.startTime,
          endTime: form.endTime,
          mode: form.meetingMode,
          meetingLink:
            form.meetingMode === "Virtual"
              ? form.meetingLink
              : "",
          location:
            form.meetingMode === "Office"
              ? form.location
              : "",
        };
      }

      const url = editingId
        ? `${announcementsApiUrl}/${editingId}`
        : announcementsApiUrl;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to save announcement."
        );
      }

      setSuccess(
        editingId
          ? "Announcement updated successfully."
          : "Announcement created successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      setLoading(true);
      await fetchAnnouncements();
    } catch (error) {
      console.error("Save announcement error:", error);

      setError(
        error.message || "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  };

  // ====================================================
  // DELETE ANNOUNCEMENT
  // ====================================================

  const handleDelete = async (announcementId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(announcementId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${announcementsApiUrl}/${announcementId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to delete announcement."
        );
      }

      setAnnouncements((previous) =>
        previous.filter(
          (announcement) => announcement._id !== announcementId
        )
      );

      if (selectedAnnouncement?._id === announcementId) {
        setSelectedAnnouncement(null);
      }

      setSuccess("Announcement deleted successfully.");
    } catch (error) {
      console.error("Delete announcement error:", error);

      setError(
        error.message || "Failed to delete announcement."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ====================================================
  // MARK ANNOUNCEMENT AS READ
  // ====================================================

  const handleOpenAnnouncement = async (announcement) => {
    try {
      setError("");

      const response = await fetch(
        `${announcementsApiUrl}/${announcement._id}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to mark announcement as read."
        );
      }

      const userId = currentUser?._id || currentUser?.id;

      const updatedAnnouncement =
        data?.announcement || {
          ...announcement,
          readBy: [
            ...(announcement.readBy || []),
            userId,
          ],
        };

      setAnnouncements((previous) =>
        previous.map((item) =>
          item._id === announcement._id
            ? updatedAnnouncement
            : item
        )
      );

      setSelectedAnnouncement(updatedAnnouncement);

      window.dispatchEvent(
        new Event("announcementUpdated")
      );
    } catch (error) {
      console.error("Mark as read error:", error);

      // Still open the announcement if the read endpoint fails.
      setSelectedAnnouncement(announcement);
    }
  };

  // ====================================================
  // FILTER ANNOUNCEMENTS
  // ====================================================

  const filteredAnnouncements = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return announcements.filter((announcement) => {
      const matchesSearch =
        (announcement.title || "")
          .toLowerCase()
          .includes(searchTerm) ||
        (announcement.message || "")
          .toLowerCase()
          .includes(searchTerm);

      const matchesType =
        filterType === "All" ||
        announcement.type === filterType;

      return matchesSearch && matchesType;
    });
  }, [announcements, search, filterType]);

  // ====================================================
  // UNREAD COUNT
  // ====================================================

  const currentUserId =
    currentUser?._id || currentUser?.id || "";

  const unreadCount = announcements.filter(
    (announcement) => {
      if (!currentUserId) return false;

      return !announcement.readBy?.some((user) => {
        const readUserId =
          typeof user === "object"
            ? user?._id || user?.id
            : user;

        return String(readUserId) === String(currentUserId);
      });
    }
  ).length;

  // ====================================================
  // PERMISSIONS
  // ====================================================

  const canManageAnnouncements =
    role === "manager" || role === "hr";

  const audienceOptions =
    role === "manager"
      ? [{ value: "hr", label: "HR" }]
      : [
          { value: "all-employees", label: "All Employees" },
          { value: "selected-employees", label: "Selected Employees" },
        ];

  const canModifyAnnouncement = (announcement) => {
    if (!canManageAnnouncements || !currentUserId) {
      return false;
    }

    const creatorId =
      announcement.createdBy?._id || announcement.createdBy;

    return String(creatorId) === String(currentUserId);
  };

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-100 text-violet-700">
            <Megaphone size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Announcements
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Company updates, important information and team communication.
            </p>
          </div>
        </div>

        {canManageAnnouncements && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Create Announcement
          </button>
        )}
      </div>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <Check size={18} />
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <Info size={18} className="mt-0.5 shrink-0" />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0"
            aria-label="Dismiss error message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Total Announcements
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900">
                {announcements.length}
              </p>
            </div>

            <div className="rounded-lg bg-violet-50 p-3 text-violet-600">
              <Megaphone size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Unread Announcements
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900">
                {unreadCount}
              </p>
            </div>

            <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
              <Bell size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Urgent Notices
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900">
                {
                  announcements.filter(
                    (announcement) =>
                      announcement.priority === "Urgent"
                  ).length
                }
              </p>
            </div>

            <div className="rounded-lg bg-red-50 p-3 text-red-600">
              <Info size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search announcements..."
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </div>

        <select
          value={filterType}
          onChange={(event) => setFilterType(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
        >
          <option value="All">All Types</option>

          {announcementTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleRefreshAnnouncements}
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {/* ANNOUNCEMENT LIST */}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-violet-600" />

          <p className="mt-4 text-sm text-slate-500">
            Loading announcements...
          </p>
        </div>
      ) : filteredAnnouncements.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-violet-50 text-violet-600">
            <Megaphone size={26} />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-slate-800">
            No announcements found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {search || filterType !== "All"
              ? "Try changing your search or filter."
              : "There are no announcements available yet."}
          </p>

          {canManageAnnouncements && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Plus size={17} />
              Create Announcement
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredAnnouncements.map((announcement) => {
            const TypeIcon = getTypeIcon(announcement.type);

            const canModify = canModifyAnnouncement(announcement);

            const announcementRead = announcement.readBy?.some(
              (user) => {
                const readUserId =
                  typeof user === "object"
                    ? user?._id || user?.id
                    : user;

                return (
                  String(readUserId) === String(currentUserId)
                );
              }
            );

            const isUnread = !announcementRead;

            return (
              <article
                key={announcement._id}
                className={`rounded-xl border bg-white p-5 transition hover:border-violet-200 hover:shadow-sm ${
                  isUnread
                    ? "border-l-4 border-l-violet-500 border-y-slate-200 border-r-slate-200"
                    : "border-slate-200"
                }`}
              >
                {/* CARD HEADER */}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${getTypeStyle(
                        announcement.type
                      )}`}
                    >
                      <TypeIcon size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-slate-900">
                        {announcement.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(
                          announcement.createdAt ||
                            announcement.updatedAt
                        )}
                      </p>
                    </div>
                  </div>

                  {isUnread && (
                    <span className="shrink-0 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-700">
                      New
                    </span>
                  )}
                </div>

                {/* BADGES */}

                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${getTypeStyle(
                      announcement.type
                    )}`}
                  >
                    {announcement.type || "General Information"}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityStyle(
                      announcement.priority
                    )}`}
                  >
                    {announcement.priority || "Normal"}
                  </span>
                </div>

                {/* MESSAGE */}

                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                  {(announcement.message || "").length > 180
                    ? `${announcement.message.slice(0, 180)}...`
                    : announcement.message}
                </p>

                {/* OPTIONAL MEETING DETAILS */}

                {announcement.type === "Meeting" &&
                  announcement.meeting && (
                    <div className="mt-4 rounded-lg bg-slate-50 p-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <CalendarDays size={16} />
                        {formatDate(
                          announcement.meeting.date
                        )}
                      </div>

                      {(announcement.meeting.startTime ||
                        announcement.meeting.endTime) && (
                        <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                          <Clock size={14} />

                          {announcement.meeting.startTime || "--:--"}
                          {" - "}
                          {announcement.meeting.endTime || "--:--"}
                        </p>
                      )}

                      {announcement.meeting.location && (
                        <p className="mt-2 text-xs text-slate-500">
                          Location: {announcement.meeting.location}
                        </p>
                      )}

                      {announcement.meeting.meetingLink && (
                        <a
                          href={announcement.meeting.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block break-all text-xs font-medium text-violet-600 hover:underline"
                        >
                          Join Meeting
                        </a>
                      )}
                    </div>
                  )}

                {/* CARD FOOTER */}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenAnnouncement(announcement)
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:text-violet-800"
                  >
                    View Details
                    <ChevronRight size={16} />
                  </button>

                  <div className="flex items-center gap-2">
                    {canModify && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenEdit(announcement)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Edit3 size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={
                            deletingId === announcement._id
                          }
                          onClick={() =>
                            handleDelete(announcement._id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={14} />

                          {deletingId === announcement._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT ANNOUNCEMENT FORM */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:items-center">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId
                    ? "Edit Announcement"
                    : "Create Announcement"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Share important information with your team.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                {/* TITLE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Announcement Title *
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter announcement title"
                    required
                    maxLength={150}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                {/* MESSAGE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Message *
                  </label>

                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your announcement..."
                    required
                    rows={5}
                    maxLength={5000}
                    className="w-full resize-y rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {form.message.length}/5000
                  </p>
                </div>

                {/* TYPE AND PRIORITY */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Announcement Type
                    </label>

                    <select
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                    >
                      {announcementTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Priority
                    </label>

                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                    >
                      {priorities.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* AUDIENCE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Audience
                  </label>

                  <select
                    name="audienceType"
                    value={form.audienceType}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                  >
                    {audienceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SPECIFIC EMPLOYEES */}

                {form.audienceType === "selected-employees" && (
                  <div className="rounded-lg border border-slate-200 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-700">
                        Select Recipients
                      </p>

                      <button
                        type="button"
                        onClick={handleSelectAllEmployees}
                        className="text-xs font-semibold text-violet-600 hover:underline"
                      >
                        {form.recipients.length === employees.length
                          ? "Clear All"
                          : "Select All"}
                      </button>
                    </div>

                    {employees.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No employees available. Check the employees API.
                      </p>
                    ) : (
                      <div className="max-h-48 space-y-2 overflow-y-auto">
                        {employees.map((employee) => (
                          <label
                            key={employee._id}
                            className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
                          >
                            <input
                              type="checkbox"
                              checked={form.recipients.includes(
                                employee._id
                              )}
                              onChange={() =>
                                handleEmployeeSelection(
                                  employee._id
                                )
                              }
                              className="h-4 w-4 accent-violet-600"
                            />

                            <div>
                              <p className="text-sm font-medium text-slate-700">
                                {employee.name ||
                                  employee.fullName ||
                                  employee.email}
                              </p>

                              {employee.email && (
                                <p className="text-xs text-slate-500">
                                  {employee.email}
                                </p>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    )}

                    {form.recipients.length === 0 && (
                      <p className="mt-2 text-xs text-orange-600">
                        Select at least one employee.
                      </p>
                    )}
                  </div>
                )}

                {/* RELATED PROJECT */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Related Project (Optional)
                  </label>

                  <select
                    name="relatedProject"
                    value={form.relatedProject}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                  >
                    <option value="">No Related Project</option>

                    {projects.map((project) => (
                      <option
                        key={project._id}
                        value={project._id}
                      >
                        {project.name ||
                          project.title ||
                          "Untitled Project"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* MEETING DETAILS */}

                {form.type === "Meeting" && (
                  <div className="space-y-4 rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                    <h3 className="font-semibold text-slate-800">
                      Meeting Details
                    </h3>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Meeting Date
                      </label>

                      <input
                        type="date"
                        name="meetingDate"
                        value={form.meetingDate}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Start Time
                        </label>

                        <input
                          type="time"
                          name="startTime"
                          value={form.startTime}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          End Time
                        </label>

                        <input
                          type="time"
                          name="endTime"
                          value={form.endTime}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Meeting Mode
                      </label>

                      <select
                        name="meetingMode"
                        value={form.meetingMode}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                      >
                        <option value="Virtual">Virtual</option>
                        <option value="Office">Office</option>
                      </select>
                    </div>

                    {form.meetingMode === "Virtual" ? (
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Meeting Link
                        </label>

                        <input
                          type="url"
                          name="meetingLink"
                          value={form.meetingLink}
                          onChange={handleChange}
                          placeholder="https://meet.google.com/..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Office Location
                        </label>

                        <input
                          type="text"
                          name="location"
                          value={form.location}
                          onChange={handleChange}
                          placeholder="Enter meeting room or office"
                          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* FORM FOOTER */}

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 px-6 py-4">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Announcement"
                      : "Publish Announcement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENT DETAILS MODAL */}

      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:items-center">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${getTypeStyle(
                    selectedAnnouncement.type
                  )}`}
                >
                  {(() => {
                    const DetailIcon = getTypeIcon(
                      selectedAnnouncement.type
                    );

                    return <DetailIcon size={22} />;
                  })()}
                </div>

                <div>
                  <h2 className="break-words text-lg font-bold text-slate-900">
                    {selectedAnnouncement.title}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Published{" "}
                    {formatDateTime(
                      selectedAnnouncement.createdAt
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close announcement details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getTypeStyle(
                    selectedAnnouncement.type
                  )}`}
                >
                  {selectedAnnouncement.type ||
                    "General Information"}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getPriorityStyle(
                    selectedAnnouncement.priority
                  )}`}
                >
                  {selectedAnnouncement.priority || "Normal"}
                </span>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-800">
                  Announcement Message
                </h3>

                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                  {selectedAnnouncement.message}
                </p>
              </div>

              {selectedAnnouncement.type === "Meeting" &&
                selectedAnnouncement.meeting && (
                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="mb-3 font-semibold text-slate-800">
                      Meeting Information
                    </h3>

                    <div className="space-y-3 text-sm text-slate-600">
                      <p>
                        <span className="font-medium text-slate-800">
                          Date:
                        </span>{" "}
                        {formatDate(
                          selectedAnnouncement.meeting.date
                        )}
                      </p>

                      <p>
                        <span className="font-medium text-slate-800">
                          Time:
                        </span>{" "}
                        {selectedAnnouncement.meeting.startTime ||
                          "--:--"}
                        {" - "}
                        {selectedAnnouncement.meeting.endTime ||
                          "--:--"}
                      </p>

                      <p>
                        <span className="font-medium text-slate-800">
                          Mode:
                        </span>{" "}
                        {selectedAnnouncement.meeting.mode ||
                          "Not specified"}
                      </p>

                      {selectedAnnouncement.meeting.location && (
                        <p>
                          <span className="font-medium text-slate-800">
                            Location:
                          </span>{" "}
                          {selectedAnnouncement.meeting.location}
                        </p>
                      )}

                      {selectedAnnouncement.meeting.meetingLink && (
                        <a
                          href={
                            selectedAnnouncement.meeting.meetingLink
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 font-semibold text-violet-600 hover:underline"
                        >
                          Join Meeting
                          <ChevronRight size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                )}

              {selectedAnnouncement.relatedProject && (
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Related Project
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {typeof selectedAnnouncement.relatedProject ===
                    "object"
                      ? selectedAnnouncement.relatedProject.name ||
                        selectedAnnouncement.relatedProject.title ||
                        "Related Project"
                      : "Related Project"}
                  </p>
                </div>
              )}

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  Last updated:{" "}
                  {formatDateTime(
                    selectedAnnouncement.updatedAt ||
                      selectedAnnouncement.createdAt
                  )}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-200 px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
