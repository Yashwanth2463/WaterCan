const CAN_PRICE = 30;

// LOAD DATA
let customers = JSON.parse(localStorage.getItem("customers")) || [];
let drivers = JSON.parse(localStorage.getItem("drivers")) || [
  { id: 1, name: "Driver 1", phone: "", assignedCustomers: 0, deliveredCans: 0, pendingPayments: 0 },
  { id: 2, name: "Driver 2", phone: "", assignedCustomers: 0, deliveredCans: 0, pendingPayments: 0 },
  { id: 3, name: "Driver 3", phone: "", assignedCustomers: 0, deliveredCans: 0, pendingPayments: 0 },
  { id: 4, name: "Driver 4", phone: "", assignedCustomers: 0, deliveredCans: 0, pendingPayments: 0 }
];
localStorage.setItem("drivers", JSON.stringify(drivers));

const users = [
  { username: "admin", password: "admin123", role: "admin" },
  { username: "driver1", password: "driver123", role: "driver", driverId: 1 },
  { username: "driver2", password: "driver123", role: "driver", driverId: 2 },
  { username: "driver3", password: "driver123", role: "driver", driverId: 3 },
  { username: "driver4", password: "driver123", role: "driver", driverId: 4 }
];

const adminSections = document.querySelectorAll(".admin-section");
const driverSections = document.querySelectorAll(".driver-section");
const mainContent = document.getElementById("main-content");
const sidebar = document.getElementById("sidebar");
const navMenu = document.getElementById("navMenu");

// LOGIN
document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;
  const user = users.find(u => u.username === username && u.password === password && u.role === role);

  if (user) {
    document.getElementById("loginSection").style.display = "none";
    navMenu.style.display = "block";
    mainContent.style.display = "block";
    sidebar.style.display = "block";

    if (role === "admin") adminSections.forEach(s => s.style.display = "block");
    else {
      driverSections.forEach(s => s.style.display = "block");
      loadDriverDashboard(user.driverId);
    }
    updateDashboard();
  } else {
    document.getElementById("loginError").innerText = "Invalid credentials!";
  }
});

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", logout);
document.getElementById("logoutLink").addEventListener("click", e => { e.preventDefault(); logout(); });
function logout() {
  mainContent.style.display = "none";
  sidebar.style.display = "none";
  navMenu.style.display = "none";
  adminSections.forEach(s => s.style.display = "none");
  driverSections.forEach(s => s.style.display = "none");
  document.getElementById("loginSection").style.display = "block";
  document.getElementById("loginForm").reset();
}

// ADD CUSTOMER
document.getElementById("customerForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("customerName").value;
  const phone = document.getElementById("customerPhone").value;
  const address = document.getElementById("customerAddress").value;
  const fullCans = Number(document.getElementById("fullCans").value);
  const emptyCans = Number(document.getElementById("emptyCans").value);
  const totalCans = fullCans + emptyCans;
  const payment = document.getElementById("paymentType").value;
  const assignedDriverId = Number(document.getElementById("assignDriver").value);
  const amtPaid = totalCans * CAN_PRICE;
  const date = new Date().toISOString().split("T")[0];

  customers.push({ name, phone, address, fullCans, emptyCans, totalCans, payment, amtPaid, assignedDriverId, date });
  localStorage.setItem("customers", JSON.stringify(customers));
  updateDashboard();
  e.target.reset();
});

// ADD DRIVER
document.getElementById("driverForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("driverName").value;
  const phone = document.getElementById("driverPhone").value;
  const newId = drivers.length + 1;
  drivers.push({ id: newId, name, phone, assignedCustomers: 0, deliveredCans: 0, pendingPayments: 0 });
  localStorage.setItem("drivers", JSON.stringify(drivers));
  updateDashboard();
  e.target.reset();
});

// UPDATE DASHBOARD
function updateDashboard() {
  const tbodyCust = document.querySelector("#customerTable tbody");
  tbodyCust.innerHTML = "";
  customers.forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${c.name}</td><td>${c.phone}</td><td>${c.totalCans}</td><td>${c.fullCans}</td><td>${c.emptyCans}</td><td>${c.payment}</td><td>₹${c.amtPaid}</td><td>Driver ${c.assignedDriverId}</td><td>${c.date}</td>`;
    tbodyCust.appendChild(tr);
  });

  const tbodyDriver = document.querySelector("#driverTable tbody");
  tbodyDriver.innerHTML = "";
  drivers.forEach(d => {
    const assigned = customers.filter(c => c.assignedDriverId === d.id);
    d.assignedCustomers = assigned.length;
    d.deliveredCans = assigned.reduce((sum, c) => sum + c.fullCans, 0);
    d.pendingPayments = assigned.reduce((sum, c) => sum + c.amtPaid, 0);
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${d.name}</td><td>${d.phone}</td><td>${d.assignedCustomers}</td><td>${d.deliveredCans}</td><td>₹${d.pendingPayments}</td>`;
    tbodyDriver.appendChild(tr);
  });

  document.getElementById("totalCustomers").innerText = customers.length;
  document.getElementById("totalDrivers").innerText = drivers.length;
  document.getElementById("deliveredCans").innerText = customers.reduce((sum, c) => sum + c.fullCans, 0);
  document.getElementById("pendingPayments").innerText = `₹${customers.reduce((sum, c) => sum + c.amtPaid, 0)}`;
  document.getElementById("profit").innerText = `₹${customers.reduce((sum, c) => sum + c.amtPaid, 0)}`;
}

// DRIVER DASHBOARD
function loadDriverDashboard(driverId) {
  const tbody = document.querySelector("#driverCustomerTable tbody");
  tbody.innerHTML = "";
  const driver = drivers.find(d => d.id === driverId);
  document.getElementById("driverNameDisplay").innerText = `Welcome, ${driver.name}`;
  customers.filter(c => c.assignedDriverId === driverId).forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${c.name}</td><td>${c.phone}</td><td>${c.totalCans}</td><td>${c.fullCans}</td><td>${c.emptyCans}</td><td>${c.payment}</td><td>₹${c.amtPaid}</td><td>${c.date}</td>`;
    tbody.appendChild(tr);
  });
}

// BILLING
document.getElementById("billingForm").addEventListener("submit", e => {
  e.preventDefault();
  const search = document.getElementById("billCustomer").value.toLowerCase();
  const from = new Date(document.getElementById("billFrom").value);
  const to = new Date(document.getElementById("billTo").value);

  const cust = customers.filter(c => 
    (c.name.toLowerCase().includes(search) || c.phone.includes(search)) &&
    new Date(c.date) >= from && new Date(c.date) <= to
  );

  let billHTML = `<h3>Bill for ${search}</h3>`;
  billHTML += `<table border="1" style="border-collapse: collapse;"><tr><th>Name</th><th>Phone</th><th>Total Cans</th><th>Full</th><th>Empty</th><th>Payment</th><th>Amt Paid</th><th>Date</th></tr>`;
  let total = 0;
  cust.forEach(c => {
    billHTML += `<tr><td>${c.name}</td><td>${c.phone}</td><td>${c.totalCans}</td><td>${c.fullCans}</td><td>${c.emptyCans}</td><td>${c.payment}</td><td>₹${c.amtPaid}</td><td>${c.date}</td></tr>`;
    total += c.amtPaid;
  });
  billHTML += `<tr><td colspan="6"><b>Total</b></td><td colspan="2"><b>₹${total}</b></td></tr></table>`;
  document.getElementById("billResult").innerHTML = billHTML;
});
