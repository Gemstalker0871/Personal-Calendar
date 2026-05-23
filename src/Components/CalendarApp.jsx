import React, { use, useState, useEffect } from "react";
import toast from "react-hot-toast";

const CalendarApp = () => {
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const response = await fetch("http://localhost:5000/api/events");

    const data = await response.json();

    setEvents(data);
  };

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
  const monthsOfYear = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const currentDate = new Date();

  const [currentMonth, setCurrentMonth] = useState(currentDate.getMonth());
  const [currentYear, setCurrentYear] = useState(currentDate.getFullYear());
  const [selectedDate, setSelectedDate] = useState(currentDate);
  const [showEventPopup, setShowEventPopup] = useState(false);
  const [events, setEvents] = useState([]);
  const [eventTime, setEventTime] = useState({ hours: "00", minutes: "00" });
  const [eventText, setEventText] = useState("");
  const [editingEvents, setEditingEvents] = useState(null);
  const [selectedColor, setSelectedColor] = useState("#ff4d4d");
  const [showLegend, setShowLegend] = useState(false);
  const [focusedDate, setFocusedDate] = useState(null);
  const [selectedDayEvents, setSelectedDayEvents] = useState([]);
  const [showDayPopup, setShowDayPopup] = useState(false);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const handleEventCardClick = (event) => {
    const eventDate = new Date(event.date);

    setCurrentMonth(eventDate.getMonth());
    setCurrentYear(eventDate.getFullYear());

    setFocusedDate(eventDate);
  };

  const isWeekend = (day) => {
    const date = new Date(currentYear, currentMonth, day);

    return date.getDay() === 0 || date.getDay() === 6;
  };

  const getEventsForDay = (day) => {
    return events.filter((event) => {
      const eventDate = new Date(event.date);

      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === currentMonth &&
        eventDate.getFullYear() === currentYear
      );
    });
  };

  const prevMonth = () => {
    setCurrentMonth((prevMonth) => (prevMonth === 0 ? 11 : prevMonth - 1));
    setCurrentYear((prevYear) =>
      currentMonth === 0 ? prevYear - 1 : prevYear,
    );
  };
  const nextMonth = () => {
    setCurrentMonth((prevMonth) => (prevMonth === 11 ? 0 : prevMonth + 1));
    setCurrentYear((prevYear) =>
      currentMonth === 11 ? prevYear + 1 : prevYear,
    );
  };

  const handleDayClick = (day) => {
    const clickedDate = new Date(currentYear, currentMonth, day);
    const today = new Date();

    if (clickedDate >= today || isSameDay(clickedDate, today)) {
      setSelectedDate(clickedDate);

      const dayEvents = getEventsForDay(day);

      if (dayEvents.length > 0) {
        setSelectedDayEvents(dayEvents);
        setShowDayPopup(true);
      } else {
        setShowEventPopup(true);

        setEventTime({ hours: "00", minutes: "00" });
        setEventText("");
        setEditingEvents(null);
        setSelectedColor("#ff4d4d");
      }
    }
  };

  const openAddEventPopup = () => {
    setShowDayPopup(false);

    setShowEventPopup(true);

    setEventTime({ hours: "00", minutes: "00" });
    setEventText("");
    setEditingEvents(null);
    setSelectedColor("#ff4d4d");
  };

  const handleEventSubmit = async () => {
    if (!eventText.trim()) {
      toast.error("Please enter event details");
      return;
    }
    const newEvent = {
      date: selectedDate.toISOString(),
      time: `${eventTime.hours.padStart(2, "0")}:${eventTime.minutes.padStart(2, "0")}`,
      text: eventText,
      color: selectedColor,
    };

    if (editingEvents) {
      await fetch(`http://localhost:5000/api/events/${editingEvents._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newEvent),
      });
    } else {
      await fetch("http://localhost:5000/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newEvent),
      });
    }

    fetchEvents();

    setShowEventPopup(false);
    setSelectedColor("#ff4d4d");
    setEventText("");
    setEventTime({ hours: "00", minutes: "00" });
  };

  const handleEditEvent = (event) => {
    setShowDayPopup(false);
    setSelectedDate(new Date(event.date));

    setEventTime({
      hours: event.time.split(":")[0],
      minutes: event.time.split(":")[1],
    });
    setEventText(event.text);
    setEditingEvents(event);
    setShowEventPopup(true);
    setSelectedColor(event.color);
  };

  const handleDeleteEvent = async (eventId) => {
    await fetch(`http://localhost:5000/api/events/${eventId}`, {
      method: "DELETE",
    });

    fetchEvents();
  };

  const isSameDay = (date1, date2) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const handleTimeChange = (e) => {
    const { name, value } = e.target;

    setEventTime((prevTime) => ({
      ...prevTime,
      [name]: value.padStart(2, "0"),
    }));
  };

  return (
    <div className="calendar-app">
      <div className="calendar">
        <div className="calendar-header">
          <h1 className="heading">CALENDAR</h1>

          <button className="info-btn" onClick={() => setShowLegend(true)}>
            <i className="bx bx-info-circle"></i>
          </button>
        </div>
        {showLegend && (
          <div className="legend-popup">
            <button
              className="close-legend"
              onClick={() => setShowLegend(false)}
            >
              <i className="bx bx-x"></i>
            </button>

            <h2>Color Key</h2>

            <div className="legend-item">
              <div
                className="legend-color"
                style={{ backgroundColor: "#ff4d4d" }}
              ></div>

              <span>Exam</span>
            </div>

            <div className="legend-item">
              <div
                className="legend-color"
                style={{ backgroundColor: "#4da6ff" }}
              ></div>

              <span>College Events (Placements / Seminars)</span>
            </div>

            <div className="legend-item">
              <div
                className="legend-color"
                style={{ backgroundColor: "#4dff88" }}
              ></div>

              <span>Custom</span>
            </div>

            <div className="legend-item">
              <div
                className="legend-color"
                style={{ backgroundColor: "#ffd24d" }}
              ></div>

              <span>Holiday</span>
            </div>
          </div>
        )}
        <div className="navigate-date">
          <h2 className="month">{monthsOfYear[currentMonth]}, </h2>
          <h2 className="year">{currentYear}</h2>
          <div className="buttons">
            <i className="bx bx-chevron-left" onClick={prevMonth}></i>
            <i className="bx bx-chevron-right" onClick={nextMonth}></i>
          </div>
        </div>
        <div className="weekdays">
          {daysOfWeek.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="days">
          {[...Array(firstDayIfMonth).keys()].map((_, index) => (
            <span key={`empty-${index}`} />
          ))}

          {[...Array(daysInMonth).keys()].map((day) => (
            <span
              key={day + 1}
              className={`
  ${
    day + 1 === currentDate.getDate() &&
    currentMonth === currentDate.getMonth() &&
    currentYear === currentDate.getFullYear()
      ? "current-day"
      : isWeekend(day + 1)
        ? "weekend-day"
        : ""
  }

  ${
    focusedDate &&
    day + 1 === focusedDate.getDate() &&
    currentMonth === focusedDate.getMonth() &&
    currentYear === focusedDate.getFullYear()
      ? "focused-day"
      : ""
  }
`}
              onClick={() => handleDayClick(day + 1)}
            >
              {day + 1}

              <div className="event-dots">
                {getEventsForDay(day + 1).map((event) => (
                  <div
                    key={event._id}
                    className="event-dot"
                    style={{ backgroundColor: event.color }}
                  ></div>
                ))}
              </div>
            </span>
          ))}
        </div>
      </div>

      {showDayPopup && (
        <div className="day-popup">
          <button
            className="close-legend"
            onClick={() => setShowDayPopup(false)}
          >
            <i className="bx bx-x"></i>
          </button>

          <h2>
            {monthsOfYear[selectedDate.getMonth()]} {selectedDate.getDate()}
          </h2>

          {selectedDayEvents.map((event) => (
            <div
              key={event._id}
              className="day-popup-event"
              style={{ backgroundColor: event.color }}
              onClick={() => {
                setShowDayPopup(false);
                handleEditEvent(event);
              }}
            >
              <strong>{event.time}</strong> — {event.text}
            </div>
          ))}

          <button className="event-btn" onClick={openAddEventPopup}>
            Add Another Event
          </button>
        </div>
      )}

      <div className="events">
        {showEventPopup && (
          <div className="events-popup">
            <div className="time-input">
              <div className="event-popup-time">Time</div>
              <input
                type="number"
                name="hours"
                min={0}
                max={23}
                className="hours"
                value={eventTime.hours}
                onChange={handleTimeChange}
              />
              <input
                type="number"
                name="minutes"
                min={0}
                max={59}
                className="minutes"
                value={eventTime.minutes}
                onChange={handleTimeChange}
              />
            </div>
            <div className="color-picker">
              <button
                className={selectedColor === "#ff4d4d" ? "selected-color" : ""}
                style={{ background: "#ff4d4d" }}
                onClick={() => setSelectedColor("#ff4d4d")}
              ></button>

              <button
                className={selectedColor === "#4da6ff" ? "selected-color" : ""}
                style={{ background: "#4da6ff" }}
                onClick={() => setSelectedColor("#4da6ff")}
              ></button>

              <button
                className={selectedColor === "#2d9650" ? "selected-color" : ""}
                style={{ background: "#2d9650" }}
                onClick={() => setSelectedColor("#2d9650")}
              ></button>

              <button
                className={selectedColor === "#ae9036" ? "selected-color" : ""}
                style={{ background: "#ae9036" }}
                onClick={() => setSelectedColor("#ae9036")}
              ></button>
            </div>
            <textarea
              name=""
              id=""
              placeholder="Enter Event Details (Max 60 Characters)"
              value={eventText}
              onChange={(e) => {
                if (e.target.value.length <= 60) {
                  setEventText(e.target.value);
                }
              }}
            ></textarea>
            <button className="event-btn" onClick={handleEventSubmit}>
              {editingEvents ? "Update Event" : "Add Event"}
            </button>
            <button
              className="close-event-popup"
              onClick={() => setShowEventPopup(false)}
            >
              <i className="bx bx-x"></i>
            </button>
          </div>
        )}

        {events.map((event, index) => {
          const eventDate = new Date(event.date);

          return (
            <div
              className="event"
              key={index}
              style={{ backgroundColor: event.color }}
              onClick={() => handleEventCardClick(event)}
            >
              <div className="event-date-wrapper">
                <div className="event-date">
                  {`${monthsOfYear[eventDate.getMonth()]} ${eventDate.getDate()}, ${eventDate.getFullYear()}`}
                </div>

                <div className="event-time">{event.time}</div>
              </div>

              <div className="event-text">{event.text}</div>

              <div className="event-buttons">
                <i
                  className="bx bx-edit"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditEvent(event);
                  }}
                ></i>

                <i
                  className="bx bx-message-x"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteEvent(event._id);
                  }}
                ></i>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarApp;
