/**
 * Sai Tour and Travels — Interactive Scripts
 * Handles navigation, quick enquiry form, tour booking modal, and ₹16/km fare calculator.
 */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919834173320";
  const RATE_PER_KM = 16;

  // Format currency in Indian Rupee locale
  function formatINR(amount) {
    return "\u20B9" + Number(amount).toLocaleString("en-IN");
  }

  // Build WhatsApp URL with encoded pre-filled text
  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }

  // Validate 10-digit Indian mobile number
  function normalizeMobile(raw) {
    return String(raw || "").replace(/\D/g, "");
  }

  function isValidMobile(digits) {
    return /^[6-9]\d{9}$/.test(digits);
  }

  // Set min date to today for date inputs
  function setMinTravelDates() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const todayStr = yyyy + "-" + mm + "-" + dd;

    ["heroDate", "modalDate"].forEach(function (id) {
      const input = document.getElementById(id);
      if (input) {
        input.min = todayStr;
        if (!input.value) {
          input.value = todayStr;
        }
      }
    });
  }

  // Sticky Header + Mobile Menu + ScrollSpy
  function initNavigation() {
    const header = document.getElementById("siteHeader");
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    if (menuToggle && mainNav) {
      menuToggle.addEventListener("click", function () {
        const isOpen = mainNav.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
      });

      navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
          mainNav.classList.remove("open");
          menuToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    const sectionIds = [
      "home",
      "maharashtra-tours",
      "other-states-tours",
      "mumbai-cab-service",
      "fare-calculator",
      "contact-us",
    ];

    function onScroll() {
      if (header) {
        header.classList.toggle("scrolled", window.scrollY > 16);
      }

      const scrollPos = window.scrollY + 130;
      let currentId = "home";
      sectionIds.forEach(function (id) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          currentId = id;
        }
      });

      navLinks.forEach(function (link) {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === "#" + currentId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Hero Quick Booking / Enquiry Form
  function initHeroForm() {
    const form = document.getElementById("heroEnquiryForm");
    const statusEl = document.getElementById("heroFormStatus");
    if (!form || !statusEl) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("heroName").value.trim();
      const mobileDigits = normalizeMobile(document.getElementById("heroMobile").value);
      const serviceType = document.getElementById("heroService").value;
      const travelDate = document.getElementById("heroDate").value;
      const destination = document.getElementById("heroDestination").value.trim();

      if (name.length < 2) {
        showStatus(statusEl, "error", "Please enter your full name so our team can address you properly.");
        return;
      }

      if (!isValidMobile(mobileDigits)) {
        showStatus(statusEl, "error", "Please enter a valid 10-digit Indian mobile number (starting with 6-9).");
        return;
      }

      if (!travelDate) {
        showStatus(statusEl, "error", "Please select your preferred travel date.");
        return;
      }

      const refId = "SAI-" + Math.floor(100000 + Math.random() * 900000);
      const waText =
        "Hello Sai Tour and Travels,\n" +
        "New Quick Enquiry (" + refId + "):\n" +
        "- Name: " + name + "\n" +
        "- Mobile: +91 " + mobileDigits + "\n" +
        "- Service: " + serviceType + "\n" +
        "- Travel Date: " + travelDate +
        (destination ? "\n- Route / Tour: " + destination : "");

      const waUrl = buildWhatsAppUrl(waText);

      statusEl.className = "form-status success";
      statusEl.hidden = false;
      statusEl.innerHTML =
        "<strong>Thank you, " + escapeHtml(name) + "!</strong> Your enquiry (<strong>" + refId + "</strong>) for <strong>" +
        escapeHtml(serviceType) + "</strong> on <strong>" + escapeHtml(travelDate) +
        "</strong> has been received. Our Mumbai desk will call +91 " + escapeHtml(mobileDigits) + " shortly.<br>" +
        '<a href="' + waUrl + '" target="_blank" rel="noopener noreferrer">Or send directly on WhatsApp &rarr;</a>';

      form.reset();
      setMinTravelDates();
    });
  }

  // Interactive ₹16/km Fare Calculator
  function initFareCalculator() {
    const pickupInput = document.getElementById("calcPickup");
    const dropInput = document.getElementById("calcDrop");
    const distanceInput = document.getElementById("calcDistance");
    const vehicleSelect = document.getElementById("calcVehicle");
    const fareDisplay = document.getElementById("estimatedFareDisplay");
    const breakdownDisplay = document.getElementById("fareBreakdownText");
    const whatsappBtn = document.getElementById("whatsappFareBtn");
    const routeChips = Array.from(document.querySelectorAll(".route-chip"));
    const vehicleSelectBtns = Array.from(document.querySelectorAll(".select-vehicle-btn"));

    if (!pickupInput || !dropInput || !distanceInput || !fareDisplay || !whatsappBtn) return;

    function updateFare() {
      const pickup = pickupInput.value.trim() || "Mumbai";
      const drop = dropInput.value.trim() || "Outstation";
      const rawKm = parseFloat(distanceInput.value);
      const distance = Number.isFinite(rawKm) && rawKm > 0 ? Math.round(rawKm) : 0;
      const vehicle = vehicleSelect ? vehicleSelect.value : "Sedan (Dzire / Etios)";
      const totalFare = distance * RATE_PER_KM;

      fareDisplay.textContent = formatINR(totalFare);
      if (breakdownDisplay) {
        breakdownDisplay.textContent =
          distance + " km \u00D7 " + formatINR(RATE_PER_KM) + "/km = " + formatINR(totalFare) +
          " (Toll & parking extra as actuals)";
      }

      const waMessage =
        "Hello Sai Tour and Travels,\n" +
        "I would like to book a cab at \u20B9" + RATE_PER_KM + "/km:\n" +
        "- Pickup (Mumbai): " + pickup + "\n" +
        "- Drop Location: " + drop + "\n" +
        "- Estimated Distance: " + distance + " km\n" +
        "- Preferred Vehicle: " + vehicle + "\n" +
        "- Total Estimated Fare: " + formatINR(totalFare) + " (Toll & parking extra as actuals)\n" +
        "Please confirm cab availability.";

      whatsappBtn.href = buildWhatsAppUrl(waMessage);
    }

    [pickupInput, dropInput, distanceInput].forEach(function (el) {
      el.addEventListener("input", function () {
        routeChips.forEach(function (chip) {
          chip.classList.remove("active");
        });
        updateFare();
      });
    });

    if (vehicleSelect) {
      vehicleSelect.addEventListener("change", updateFare);
    }

    routeChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        routeChips.forEach(function (c) {
          c.classList.remove("active");
        });
        chip.classList.add("active");
        pickupInput.value = chip.dataset.pickup || "Mumbai";
        dropInput.value = chip.dataset.drop || "";
        distanceInput.value = chip.dataset.km || "100";
        updateFare();
      });
    });

    vehicleSelectBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const chosenVehicle = btn.dataset.vehicle;
        if (vehicleSelect && chosenVehicle) {
          vehicleSelect.value = chosenVehicle;
          updateFare();
        }
        const calcSection = document.getElementById("fare-calculator");
        if (calcSection) {
          calcSection.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    updateFare();
  }

  // Tour Package Enquiry Modal
  function initTourModal() {
    const modal = document.getElementById("tourModal");
    const closeBtn = document.getElementById("closeModalBtn");
    const packageInfoEl = document.getElementById("modalPackageInfo");
    const packageInputEl = document.getElementById("modalPackageInput");
    const modalForm = document.getElementById("modalEnquiryForm");
    const modalStatusEl = document.getElementById("modalFormStatus");
    const modalWaLink = document.getElementById("modalWhatsappLink");
    const modalName = document.getElementById("modalName");
    const modalMobile = document.getElementById("modalMobile");
    const modalDate = document.getElementById("modalDate");
    const modalTravelers = document.getElementById("modalTravelers");
    const triggerBtns = Array.from(document.querySelectorAll(".enquire-tour-btn"));

    if (!modal || !modalForm) return;

    function syncModalWhatsappLink() {
      if (!modalWaLink) return;
      const pkg = packageInputEl.value || "Tour Package";
      const name = modalName.value.trim();
      const date = modalDate.value;
      const travelers = modalTravelers.value.trim();

      let msg = "Hello Sai Tour and Travels,\nI want to enquire about the package: " + pkg + ".";
      if (name) msg += "\n- Name: " + name;
      if (date) msg += "\n- Preferred Date: " + date;
      if (travelers) msg += "\n- Details: " + travelers;

      modalWaLink.href = buildWhatsAppUrl(msg);
    }

    function openModal(pkgName, price) {
      packageInputEl.value = pkgName + " (Starting " + price + ")";
      packageInfoEl.textContent = pkgName + " \u2022 Starting from " + price;
      modalStatusEl.hidden = true;
      modalStatusEl.textContent = "";
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      syncModalWhatsappLink();
      if (modalName) {
        modalName.focus();
      }
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    triggerBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        openModal(btn.dataset.package || "Custom Tour", btn.dataset.price || "");
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", function (event) {
      if (event.target=== modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });

    [modalName, modalDate, modalTravelers].forEach(function (el) {
      if (el) {
        el.addEventListener("input", syncModalWhatsappLink);
      }
    });

    modalForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = modalName.value.trim();
      const digits = normalizeMobile(modalMobile.value);
      const date = modalDate.value;
      const pkg = packageInputEl.value;

      if (name.length < 2) {
        showStatus(modalStatusEl, "error", "Please enter your name.");
        return;
      }
      if (!isValidMobile(digits)) {
        showStatus(modalStatusEl, "error", "Please enter a valid 10-digit mobile number.");
        return;
      }
      if (!date) {
        showStatus(modalStatusEl, "error", "Please choose your travel date.");
        return;
      }

      syncModalWhatsappLink();
      showStatus(
        modalStatusEl,
        "success",
        "Enquiry received for <strong>" + escapeHtml(pkg) + "</strong>! Our travel specialist will call +91 " +
          escapeHtml(digits) + " shortly."
      );
      modalForm.reset();
      setMinTravelDates();
      packageInputEl.value = pkg;
    });
  }

  function showStatus(el, type, htmlMessage) {
    el.className = "form-status " + type;
    el.innerHTML = htmlMessage;
    el.hidden = false;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initFooterYear() {
    const yearEl = document.getElementById("currentYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setMinTravelDates();
    initNavigation();
    initHeroForm();
    initFareCalculator();
    initAutoDistance();
    initTourModal();
    initFooterYear();
  });
 // Auto Road Distance Calculator (Maharashtra / India)
// Auto Road Distance Calculator (Maharashtra / India)
const MH_VIEWBOX = "72.6,18.4,74.2,20.3";

function getStraightDistance(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return earthRadiusKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

async function getCoordinates(placeName, nearCoords = null) {
  const cleanName = placeName.trim();
  const query =
    cleanName.toLowerCase().includes("india") ||
    cleanName.toLowerCase().includes("maharashtra")
      ? cleanName
      : `${cleanName}, Maharashtra, India`;

  // Photon API (Browser CORS friendly, OpenStreetMap data)
  const biasLat = nearCoords ? nearCoords.lat : 19.2;
  const biasLon = nearCoords ? nearCoords.lon : 73.1;

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&lat=${biasLat}&lon=${biasLon}&limit=5`;
  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json();
  let features = (data && data.features) || [];

  // Filter India results if available
  const indiaFeatures = features.filter(
    (f) =>
      f.properties &&
      (f.properties.countrycode === "IN" || f.properties.country === "India")
  );
  if (indiaFeatures.length > 0) {
    features = indiaFeatures;
  }

  if (features.length === 0) return null;

  if (nearCoords && features.length > 1) {
    features.sort((a, b) => {
      const [lonA, latA] = a.geometry.coordinates;
      const [lonB, latB] = b.geometry.coordinates;
      const distA = getStraightDistance(nearCoords.lat, nearCoords.lon, latA, lonA);
      const distB = getStraightDistance(nearCoords.lat, nearCoords.lon, latB, lonB);
      return distA - distB;
    });
  }

  const [lon, lat] = features[0].geometry.coordinates;
  return { lat, lon };
}

async function calculateRoadDistance(pickup, drop) {
  const start = await getCoordinates(pickup);
  if (!start) throw new Error("Location not found");

  const end = await getCoordinates(drop, start);
  if (!end) throw new Error("Location not found");

  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${start.lon},${start.lat};${end.lon},${end.lat}?overview=false`;
  const response = await fetch(osrmUrl);
  if (!response.ok) throw new Error("Route service error");

  const data = await response.json();
  if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
    throw new Error("Route not found");
  }

  return Math.round(data.routes[0].distance / 1000);
}

function initAutoDistance() {
  const pickupInput = document.getElementById("calcPickup");
  const dropInput = document.getElementById("calcDrop");
  const distanceInput = document.getElementById("calcDistance");

  if (!pickupInput || !dropInput || !distanceInput) return;

  let typingTimer;
  function handleLocationChange() {
    const pickup = pickupInput.value.trim();
    const drop = dropInput.value.trim();

    if (pickup.length < 3 || drop.length < 3) return;

    clearTimeout(typingTimer);
    typingTimer = setTimeout(async () => {
      try {
        distanceInput.placeholder = "Calculating...";
        const km = await calculateRoadDistance(pickup, drop);
        distanceInput.value = km;
        distanceInput.dispatchEvent(new Event("input", { bubbles: true }));
      } catch (err) {
        console.warn("Auto distance error:", err.message);
      } finally {
        distanceInput.placeholder = "";
      }
    }, 800);
  }

  pickupInput.addEventListener("input", handleLocationChange);
  dropInput.addEventListener("input", handleLocationChange);
}
})();
