const lensData = {
  buyer: {
    mode: "Buyer route active",
    kicker: "Live request path",
    title: "Goat and sheep availability",
    text: "Customers see what to ask before calling.",
    color: "#0c5b3d"
  },
  seller: {
    mode: "Seller review active",
    kicker: "Photo packet",
    title: "Clean seller intake",
    text: "Photos, video, weight, age, breed, and pickup details.",
    color: "#b86638"
  },
  grazing: {
    mode: "Grazing route active",
    kicker: "Property sketch",
    title: "Map before the visit",
    text: "Sketch access, shade, water, and rough coverage.",
    color: "#2d7e9d"
  },
  halal: {
    mode: "Halal planning active",
    kicker: "Event request",
    title: "Eid and Aqiqah notes",
    text: "Quantity, occasion, timing, and callback path.",
    color: "#eeb24a"
  }
};

const serviceData = {
  buyer: {
    image: "images/animals2.png",
    badge: "Live availability",
    kicker: "Buyer route",
    title: "Find the right animal without guessing.",
    text: "Customers can select the buying lane, see what details matter, and call with a clean request instead of sending scattered messages.",
    facts: ["Goats", "Sheep", "Cattle", "Pickup details"]
  },
  seller: {
    image: "images/farmer-with-goat.png",
    badge: "Seller packet",
    kicker: "Seller intake",
    title: "Turn photos and videos into a serious review flow.",
    text: "Sellers learn exactly what to send: clear photos, short video, weight, age, breed if known, and location for pickup planning.",
    facts: ["Photo review", "Video proof", "Pickup option", "Fast reply"]
  },
  grazing: {
    image: "images/goat-graze.png",
    badge: "Property preview",
    kicker: "Grazing route",
    title: "Make animal rental visual and easy to explain.",
    text: "Instead of vague property questions, the page lets customers map the yard and start the conversation with useful context.",
    facts: ["Yard layout", "Access path", "Shade", "Water"]
  },
  halal: {
    image: "images/animals.png",
    badge: "Event notes",
    kicker: "Halal planning",
    title: "Guide Eid, Aqiqah, wedding, and family requests.",
    text: "The request builder organizes quantity, occasion, timing, and contact path so the iGoat team can respond faster.",
    facts: ["Event timing", "Quantity", "Phone callback", "Pickup path"]
  }
};

const chatReplies = {
  buy: [
    "I want to buy goats.",
    "Great. Call 510-586-9536 with quantity, timeline, and pickup or delivery preference. The team can confirm what is available."
  ],
  sell: [
    "I want to sell livestock.",
    "Send clear photos, short videos, approximate weight, age, breed if known, and location. If approved, pickup can be discussed."
  ],
  grazing: [
    "I need grazing help.",
    "Share the property location, rough yard size, fencing details, water access, and timeline. The team can review if animal rental makes sense."
  ]
};

const assistantQuickReplies = {
  price: [
    "What do goats usually cost?",
    "Pricing depends on animal, size, timing, and availability. The current public example is a medium male goat listed around $150. For the real number today, call 510-586-9536 and tell the team what animal, quantity, and timeline you need."
  ],
  sell: [
    "I want to sell an animal.",
    "Send clear photos, a short walking video, approximate weight, age, breed if known, and pickup location. The team reviews the animal first, then discusses listing or pickup options."
  ],
  grazing: [
    "Can I rent animals for grazing?",
    "Yes. Grazing requests should include property location, yard or lot size, fencing details, water access, and timeline. The team can tell you if animal rental makes sense for the property."
  ],
  hours: [
    "What are your hours?",
    "iGoat Market is listed as Monday through Friday, 8:00 AM to 5:00 PM. For urgent availability, call 510-586-9536."
  ]
};

let activeLens = "buyer";
let lensPointer = { x: 0, y: 0 };
const lensImages = {
  buyer: Object.assign(new Image(), { src: "images/hero-market.png" }),
  seller: Object.assign(new Image(), { src: "images/farmer-with-goat.png" }),
  grazing: Object.assign(new Image(), { src: "images/goat-graze.png" }),
  halal: Object.assign(new Image(), { src: "images/animals.png" })
};

function traceRoundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
}

function drawCoverImage(ctx, image, x, y, width, height, radius) {
  if (!image.complete || !image.naturalWidth) return false;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const drawX = x + (width - drawWidth) / 2;
  const drawY = y + (height - drawHeight) / 2;
  ctx.save();
  ctx.beginPath();
  traceRoundRect(ctx, x, y, width, height, radius);
  ctx.clip();
  ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  const shade = ctx.createLinearGradient(x, y, x, y + height);
  shade.addColorStop(0, "rgba(5, 32, 27, 0.02)");
  shade.addColorStop(0.55, "rgba(5, 32, 27, 0.08)");
  shade.addColorStop(1, "rgba(5, 32, 27, 0.38)");
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, width, height);
  ctx.restore();
  return true;
}

function initLensCanvas() {
  const canvas = document.getElementById("marketLensCanvas");
  const shell = document.querySelector(".lens-shell");
  if (!canvas || !shell) return;

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.8);

  function resize() {
    const rect = shell.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function ellipsePath(cx, cy, rx, ry, rotation) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.restore();
  }

  function draw(time) {
    const rect = shell.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const t = time * 0.001;
    const active = lensData[activeLens];

    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "rgba(5, 46, 38, 0.14)");
    bg.addColorStop(0.48, "rgba(22, 79, 56, 0.2)");
    bg.addColorStop(1, "rgba(141, 118, 56, 0.18)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 9; i += 1) {
      ctx.strokeStyle = `rgba(238, 245, 218, ${0.08 + i * 0.007})`;
      ctx.lineWidth = 1;
      ellipsePath(w * 0.5, h * 0.56, 80 + i * 42, 34 + i * 20, -0.14 + Math.sin(t * 0.2) * 0.03);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(w * 0.5 + lensPointer.x * 18, h * 0.52 + lensPointer.y * 12);
    ctx.rotate(-0.12 + Math.sin(t * 0.25) * 0.02);

    const imageWidth = Math.min(w * 0.58, 520);
    const imageHeight = Math.min(h * 0.34, 280);
    const imageX = -imageWidth / 2;
    const imageY = -imageHeight / 2 - 8;
    const didDrawImage = drawCoverImage(ctx, lensImages[activeLens], imageX, imageY, imageWidth, imageHeight, 32);

    if (!didDrawImage) {
      const island = ctx.createRadialGradient(0, -40, 20, 0, 0, 280);
      island.addColorStop(0, "#f8f4d8");
      island.addColorStop(0.36, "#b9d889");
      island.addColorStop(1, "#6da064");
      ctx.fillStyle = island;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.32, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255, 253, 247, 0.76)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundRect(ctx, imageX, imageY, imageWidth, imageHeight, 32);
    ctx.stroke();

    ctx.strokeStyle = "rgba(238,178,74,.78)";
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -t * 44;
    ctx.beginPath();
    ctx.ellipse(0, 0, imageWidth * 0.55, imageHeight * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = "rgba(121,206,220,.8)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(-w * 0.02, h * 0.005, imageWidth * 0.38, imageHeight * 0.2, -0.35, 0.15, Math.PI * 1.45);
    ctx.stroke();

    const glowPoints = [
      [-imageWidth * 0.36, -imageHeight * 0.12, "#fff7df"],
      [-imageWidth * 0.22, imageHeight * 0.2, "#f0c875"],
      [imageWidth * 0.26, -imageHeight * 0.18, "#fff7df"],
      [imageWidth * 0.38, imageHeight * 0.16, "#e3c188"],
      [0, imageHeight * 0.26, "#fff7df"],
      [-imageWidth * 0.04, imageHeight * 0.02, "#f0c875"]
    ];
    glowPoints.forEach((dot, index) => {
      ctx.shadowColor = dot[2];
      ctx.shadowBlur = 16;
      ctx.fillStyle = dot[2];
      ctx.beginPath();
      ctx.ellipse(dot[0] + Math.sin(t + index) * 6, dot[1] + Math.cos(t * 0.8 + index) * 4, 5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    ctx.restore();

    const nodePositions = [
      [w * 0.22, h * 0.34, "Buy"],
      [w * 0.77, h * 0.35, "Sell"],
      [w * 0.25, h * 0.72, "Graze"],
      [w * 0.76, h * 0.7, "Plan"]
    ];

    nodePositions.forEach((node, index) => {
      const pulse = 1 + Math.sin(t * 1.8 + index) * 0.05;
      ctx.fillStyle = "rgba(255,253,247,.78)";
      ctx.strokeStyle = index === Object.keys(lensData).indexOf(activeLens) ? active.color : "rgba(12,91,61,.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(node[0] - 50 * pulse, node[1] - 22 * pulse, 100 * pulse, 44 * pulse, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active.color;
      ctx.font = "800 15px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node[2], node[0], node[1]);
    });

    requestAnimationFrame(draw);
  }

  shell.addEventListener("pointermove", (event) => {
    const rect = shell.getBoundingClientRect();
    lensPointer = {
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5
    };
  });

  shell.addEventListener("pointerleave", () => {
    lensPointer = { x: 0, y: 0 };
  });

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}

function setLens(key) {
  activeLens = key;
  const data = lensData[key];
  document.getElementById("lensMode").textContent = data.mode;
  document.getElementById("lensKicker").textContent = data.kicker;
  document.getElementById("lensTitle").textContent = data.title;
  document.getElementById("lensText").textContent = data.text;
  document.querySelectorAll(".dock-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.lens === key);
  });
}

function initDock() {
  document.querySelectorAll(".dock-button").forEach((button) => {
    button.addEventListener("click", () => setLens(button.dataset.lens));
  });
}

function initStudio() {
  const stageImage = document.getElementById("stageImage");
  const stageBadge = document.getElementById("stageBadge");
  const stageKicker = document.getElementById("stageKicker");
  const stageTitle = document.getElementById("stageTitle");
  const stageText = document.getElementById("stageText");
  const stageFacts = document.getElementById("stageFacts");

  document.querySelectorAll(".studio-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = serviceData[tab.dataset.service];
      document.querySelectorAll(".studio-tab").forEach((item) => item.classList.toggle("active", item === tab));
      setLens(tab.dataset.service === "halal" ? "halal" : tab.dataset.service);
      stageImage.style.opacity = "0";
      stageImage.style.transform = "scale(1.02)";
      setTimeout(() => {
        stageImage.src = selected.image;
        stageBadge.textContent = selected.badge;
        stageKicker.textContent = selected.kicker;
        stageTitle.textContent = selected.title;
        stageText.textContent = selected.text;
        stageFacts.innerHTML = selected.facts.map((fact) => `<span>${fact}</span>`).join("");
        stageImage.style.opacity = "1";
        stageImage.style.transform = "";
      }, 160);
    });
  });
}

function initPasture() {
  const pastureCanvas = document.getElementById("pastureCanvas");
  const clearPasture = document.getElementById("clearPasture");
  const unitCount = document.getElementById("unitCount");
  const canvasAdvice = document.getElementById("canvasAdvice");
  const coverageMetric = document.getElementById("coverageMetric");
  let dragging = null;

  function units() {
    return [...pastureCanvas.querySelectorAll(".placed-unit")];
  }

  function updateUnitText() {
    const count = units().length;
    unitCount.textContent = `${count} ${count === 1 ? "unit" : "units"} placed`;
    coverageMetric.textContent = count >= 5 ? "Large" : count >= 3 ? "Good" : "Medium";
    canvasAdvice.textContent = count >= 5
      ? "This looks like a larger property conversation. A callback should confirm fencing, access, water, and timing."
      : "Start with shaded areas and a clean access path. Click anywhere on the field to add another preview unit.";
  }

  function placeUnit(clientX, clientY, target) {
    const rect = pastureCanvas.getBoundingClientRect();
    const x = Math.max(5, Math.min(88, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(82, ((clientY - rect.top) / rect.height) * 100));
    target.style.left = `${x}%`;
    target.style.top = `${y}%`;
    updateUnitText();
  }

  pastureCanvas.addEventListener("pointerdown", (event) => {
    if (event.target.classList.contains("placed-unit")) {
      dragging = event.target;
      dragging.setPointerCapture(event.pointerId);
      return;
    }
    if (event.target === clearPasture) return;
    const unit = document.createElement("button");
    unit.className = "placed-unit";
    unit.type = "button";
    unit.setAttribute("aria-label", `Grazing unit ${units().length + 1}`);
    unit.style.animationDelay = `${-(units().length % 4)}s`;
    pastureCanvas.appendChild(unit);
    placeUnit(event.clientX, event.clientY, unit);
  });

  pastureCanvas.addEventListener("pointermove", (event) => {
    if (dragging) placeUnit(event.clientX, event.clientY, dragging);
  });

  pastureCanvas.addEventListener("pointerup", () => {
    dragging = null;
  });

  clearPasture.addEventListener("click", (event) => {
    event.stopPropagation();
    units().forEach((unit, index) => {
      if (index > 1) unit.remove();
    });
    updateUnitText();
  });

  updateUnitText();
}

function initPlanner() {
  const animalType = document.getElementById("animalType");
  const quantity = document.getElementById("quantity");
  const occasion = document.getElementById("occasion");
  const contactPath = document.getElementById("contactPath");
  const quantityText = document.getElementById("quantityText");
  const summaryTitle = document.getElementById("summaryTitle");
  const summaryCopy = document.getElementById("summaryCopy");

  function updateSummary() {
    const count = Number(quantity.value);
    const animal = animalType.value;
    const unit = count === 1 ? "item" : "items";
    quantityText.textContent = `${count} ${unit}`;
    summaryTitle.textContent = `${count} ${animal}`;
    summaryCopy.textContent = `Recommended path: confirm ${animal.toLowerCase()} availability for ${occasion.value.toLowerCase()}, then follow up by ${contactPath.value.toLowerCase()}.`;
  }

  [animalType, quantity, occasion, contactPath].forEach((input) => {
    input.addEventListener("input", updateSummary);
    input.addEventListener("change", updateSummary);
  });
  updateSummary();
}

function initEmbeddedChat() {
  const chatMessages = document.getElementById("chatMessages");
  document.querySelectorAll("[data-chat]").forEach((button) => {
    button.addEventListener("click", () => {
      const [question, answer] = chatReplies[button.dataset.chat];
      appendMessage(chatMessages, question, "user");
      setTimeout(() => appendTyping(chatMessages, answer, "bot", 2), 300);
    });
  });
}

function getAssistantReply(text) {
  const message = text.toLowerCase();
  if (message.includes("hour") || message.includes("open") || message.includes("time")) {
    return assistantQuickReplies.hours[1];
  }
  if (message.includes("location") || message.includes("address") || message.includes("where")) {
    return "iGoat Market is located at 4520 Roop Road, Gilroy, California. Call 510-586-9536 before heading over so the team can confirm availability and timing.";
  }
  if (message.includes("sell") || message.includes("photo") || message.includes("video")) {
    return assistantQuickReplies.sell[1];
  }
  if (message.includes("graz") || message.includes("lawn") || message.includes("yard") || message.includes("rent")) {
    return assistantQuickReplies.grazing[1];
  }
  if (message.includes("eid") || message.includes("aqiqah") || message.includes("hakikah") || message.includes("wedding") || message.includes("halal") || message.includes("slaughter")) {
    return "For Eid, Aqiqah/Hakikah, weddings, personal, or family halal service planning, call 510-586-9536 with the date, quantity, animal type, and pickup or service preference.";
  }
  if (message.includes("price") || message.includes("cost") || message.includes("$") || message.includes("goat")) {
    return assistantQuickReplies.price[1];
  }
  if (message.includes("pig")) {
    return "The current site notes that pigs are not accepted. iGoat focuses on halal livestock requests and related services.";
  }
  if (message.includes("call") || message.includes("phone") || message.includes("contact") || message.includes("email")) {
    return "Fastest contact: call 510-586-9536. Email is support@igoatmarket.com. For seller review, include photos, short videos, location, and basic animal details.";
  }
  return "I can help route this. Tell me if you are trying to buy livestock, sell an animal, rent grazing help, or plan a halal event. For the fastest answer, call 510-586-9536.";
}

function initFloatingAssistant() {
  const assistantLaunch = document.getElementById("assistantLaunch");
  const assistantWidget = document.getElementById("assistantWidget");
  const assistantClose = document.getElementById("assistantClose");
  const assistantMessages = document.getElementById("assistantMessages");
  const assistantForm = document.getElementById("assistantForm");
  const assistantInput = document.getElementById("assistantInput");
  const heroAssistantButton = document.getElementById("heroAssistantButton");

  function setAssistantOpen(open) {
    assistantWidget.classList.toggle("open", open);
    assistantWidget.setAttribute("aria-hidden", String(!open));
    if (open) setTimeout(() => assistantInput.focus(), 180);
  }

  assistantLaunch.addEventListener("click", () => setAssistantOpen(true));
  heroAssistantButton.addEventListener("click", () => setAssistantOpen(true));
  assistantClose.addEventListener("click", () => setAssistantOpen(false));

  document.querySelectorAll("[data-assistant]").forEach((button) => {
    button.addEventListener("click", () => {
      const [question, answer] = assistantQuickReplies[button.dataset.assistant];
      setAssistantOpen(true);
      appendMessage(assistantMessages, question, "user");
      setTimeout(() => appendTyping(assistantMessages, answer, "bot", 3), 240);
    });
  });

  assistantForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = assistantInput.value.trim();
    if (!text) return;
    appendMessage(assistantMessages, text, "user");
    assistantInput.value = "";
    setTimeout(() => appendTyping(assistantMessages, getAssistantReply(text), "bot", 3), 240);
  });
}

function appendMessage(container, text, type) {
  const message = document.createElement("p");
  message.className = type;
  message.textContent = text;
  container.appendChild(message);
  container.scrollTop = container.scrollHeight;
}

function appendTyping(container, text, type, step) {
  const message = document.createElement("p");
  message.className = type;
  container.appendChild(message);
  let index = 0;
  const interval = setInterval(() => {
    message.textContent = text.slice(0, index);
    index += step;
    container.scrollTop = container.scrollHeight;
    if (index > text.length + step) {
      message.textContent = text;
      clearInterval(interval);
    }
  }, 15);
}

initLensCanvas();
initDock();
initStudio();
initPasture();
initPlanner();
initEmbeddedChat();
initFloatingAssistant();
