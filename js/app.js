const STORAGE_KEY = "servicedesk_tickets";

let tickets = loadTickets();

const transitions = {
    "Open": "In Progress",
    "In Progress": "Resolved",
    "Resolved": "Closed"
};

function loadTickets() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Unable to load tickets:", error);
        return [];
    }
}

function saveTickets() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tickets)
    );
}

function createTicket(event) {
    event.preventDefault();

    const employee = document.getElementById("employee")
        .value.trim();

    const category = document.getElementById("category")
        .value;

    const subject = document.getElementById("subject")
        .value.trim();

    const description = document.getElementById("description")
        .value.trim();

    const impact = document.getElementById("impact")
        .value;

    const message = document.getElementById("message");

    if (!/^EMP\d{3,6}$/.test(employee)) {
        message.textContent =
            "Invalid Employee ID. Example: EMP001";
        return;
    }

    const validCategories = [
        "Laptop", "Network", "Email",
        "Software", "Printer", "Access"
    ];

    if (
        !validCategories.includes(category) ||
        !subject ||
        !description ||
        !["Low", "Medium", "High"].includes(impact)
    ) {
        message.textContent =
            "Please complete all fields correctly.";
        return;
    }

    const ticket = {
        id: "TKT-" + crypto.randomUUID(),
        employee,
        category,
        subject,
        description,
        impact,
        status: "Open",
        created: new Date().toISOString()
    };

    tickets.push(ticket);

    try {
        saveTickets();
    } catch (error) {
        tickets.pop();
        message.textContent =
            "Unable to save ticket.";
        return;
    }

    message.textContent =
        "Ticket created successfully! Reference: " +
        ticket.id;

    document.getElementById("ticketForm").reset();

    displayTickets();
}

function updateStatus(ticketId) {
    const ticket = tickets.find(
        item => item.id === ticketId
    );

    if (!ticket) return;

    const nextStatus = transitions[ticket.status];

    if (!nextStatus) return;

    const previousStatus = ticket.status;
    ticket.status = nextStatus;

    try {
        saveTickets();
    } catch (error) {
        ticket.status = previousStatus;
        alert("Unable to save status.");
    }

    displayTickets();
}

function displayTickets() {
    const list = document.getElementById("ticketList");

    const status = document.getElementById("statusFilter")
        .value;

    const category = document.getElementById("categoryFilter")
        .value;

    const reference = document.getElementById("referenceFilter")
        .value.trim().toLowerCase();

    list.replaceChildren();

    const filtered = tickets.filter(ticket =>
        (!status || ticket.status === status) &&
        (!category || ticket.category === category) &&
        ticket.id.toLowerCase().includes(reference)
    );

    if (filtered.length === 0) {
        list.textContent = "No tickets found.";
        return;
    }

    filtered.forEach(ticket => {
        const div = document.createElement("div");
        div.className = "ticket";

        const details = document.createElement("p");

        details.textContent =
            `${ticket.id} | ${ticket.subject} | ` +
            `${ticket.category} | ${ticket.status}`;

        div.appendChild(details);

        if (transitions[ticket.status]) {
            const button = document.createElement("button");

            button.textContent =
                "Move to " + transitions[ticket.status];

            button.addEventListener("click", () => {
                updateStatus(ticket.id);
            });

            div.appendChild(button);
        }

        list.appendChild(div);
    });
}

document.getElementById("ticketForm")
    .addEventListener("submit", createTicket);

document.getElementById("statusFilter")
    .addEventListener("change", displayTickets);

document.getElementById("categoryFilter")
    .addEventListener("change", displayTickets);

document.getElementById("referenceFilter")
    .addEventListener("input", displayTickets);

displayTickets();
