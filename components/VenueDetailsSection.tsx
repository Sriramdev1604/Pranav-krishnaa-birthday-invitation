"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  NavigationIcon,
} from "./Icons";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/place/HOTEL+PAMS/@11.102579,79.6469778,17z/data=!3m1!4b1!4m9!3m8!1s0x3a5526ccbac1ebbb:0xc6322d813d3cc4e7!5m2!4m1!1i2!8m2!3d11.102579!4d79.6495527!16s%2Fg%2F1thpv80d";

const GOOGLE_CALENDAR_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pranav+Krishnaa%27s+First+Birthday&dates=20261212T123000Z/20261212T143000Z&details=Join+us+to+celebrate+Pranav+Krishnaa%27s+first+birthday!&location=HOTEL+PAMS%2C+Mayiladuthurai%2C+Tamil+Nadu&ctz=Asia/Kolkata";

function formatUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function buildIcsContent(): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pranav Krishnaa//First Birthday Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Kolkata",
    "X-LIC-LOCATION:Asia/Kolkata",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0530",
    "TZOFFSETTO:+0530",
    "TZNAME:IST",
    "DTSTART:19700101T000000",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    "UID:pranav-krishnaa-1st-birthday-2026@pranavkrishnaa.in",
    `DTSTAMP:${formatUtcStamp(new Date())}`,
    "DTSTART;TZID=Asia/Kolkata:20261212T180000",
    "DTEND;TZID=Asia/Kolkata:20261212T200000",
    "SUMMARY:Pranav Krishnaa's First Birthday",
    "LOCATION:HOTEL PAMS\\, Mayiladuthurai\\, Tamil Nadu",
    "DESCRIPTION:Join us to celebrate Pranav Krishnaa's first birthday!",
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export default function VenueDetailsSection() {
  const [calendarDownloaded, setCalendarDownloaded] = useState(false);

  const handleDownloadIcs = () => {
    const icsContent = buildIcsContent();
    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pranav-krishnaa-first-birthday.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setCalendarDownloaded(true);
  };

  return (
    <section
      className="venue-section"
      aria-labelledby="venue-section-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.85, ease: "easeOut" }}
        className="venue-container"
      >
        {/* Section Heading */}
        <div className="venue-section-header">
          <div className="birthday-ornament-row" aria-hidden="true">
            <span className="birthday-ornament-line-l" />
            <span className="birthday-ornament-star">✦</span>
            <span className="birthday-ornament-line-r" />
          </div>
          <h2 id="venue-section-heading" className="venue-section-title">
            Venue &amp; Celebration Details
          </h2>
          <p className="venue-section-subtitle">
            Join us to celebrate Pranav Krishnaa&apos;s First Birthday
          </p>
        </div>

        {/* Premium Mobile-Screen-Inspired Invitation Card */}
        <div className="venue-card">
          {/* Decorative Corner Accents */}
          <span className="corner-accent corner-tl" aria-hidden="true" />
          <span className="corner-accent corner-tr" aria-hidden="true" />
          <span className="corner-accent corner-bl" aria-hidden="true" />
          <span className="corner-accent corner-br" aria-hidden="true" />

          {/* Hotel Image Header */}
          <div className="venue-image-wrap">
            <Image
              src="/hotel.png"
              alt="HOTEL PAMS, Mayiladuthurai"
              width={900}
              height={560}
              sizes="(max-width: 640px) 92vw, 480px"
              className="venue-hotel-image"
            />
            <div className="venue-image-gradient" aria-hidden="true" />

            {/* Decorative Calendar Date Badge */}
            <div className="venue-date-badge" aria-label="12 December 2026, Saturday">
              <span className="venue-date-month">DEC</span>
              <span className="venue-date-day">12</span>
              <span className="venue-date-weekday">SAT</span>
            </div>
          </div>

          {/* Card Body */}
          <div className="venue-card-body">
            <div className="venue-name-row">
              <MapPinIcon className="venue-gold-icon" size={20} />
              <h3 className="venue-hotel-name">HOTEL PAMS</h3>
            </div>
            <p className="venue-location-text">
              Mayiladuthurai, Tamil Nadu, India
            </p>

            {/* Date & Time Details */}
            <div className="venue-details-grid">
              <div className="venue-detail-pill">
                <CalendarIcon className="venue-gold-icon" size={16} />
                <div>
                  <span className="venue-detail-label">Date &amp; Day</span>
                  <span className="venue-detail-value">
                    12 December 2026, Saturday
                  </span>
                </div>
              </div>

              <div className="venue-detail-pill">
                <ClockIcon className="venue-gold-icon" size={16} />
                <div>
                  <span className="venue-detail-label">Time</span>
                  <span className="venue-detail-value">6:00 PM Onwards</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="venue-actions">
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="venue-btn-primary"
              >
                <NavigationIcon size={17} />
                <span>GET DIRECTIONS</span>
              </a>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="venue-btn-secondary"
              >
                <CalendarIcon size={17} />
                <span>ADD TO CALENDAR</span>
              </button>
            </div>

            {/* Calendar Helper & Google Calendar Fallback */}
            <div className="venue-calendar-fallback">
              {calendarDownloaded && (
                <p className="venue-calendar-status" role="status">
                  Calendar file (.ics) downloaded — open it to add the event to
                  your calendar app.
                </p>
              )}
              <a
                href={GOOGLE_CALENDAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="venue-gcal-link"
              >
                Or add directly via Google Calendar →
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
