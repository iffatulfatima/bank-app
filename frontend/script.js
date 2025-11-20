document.addEventListener("DOMContentLoaded", () => {
    // API base URL
    const API_URL = "http://127.0.0.1:8000";

    // View elements
    const loginView = document.getElementById("login-view");
    const mainView = document.getElementById("main-view");

    // Login form
    const loginForm = document.getElementById("login-form");
    const loginNameInput = document.getElementById("login-name");
    const loginPinInput = document.getElementById("login-pin");
    const loginError = document.getElementById("login-error");

    // Main view elements
    const userNameSpan = document.getElementById("user-name");
    const balanceAmountP = document.getElementById("balance-amount");
    const logoutButton = document.getElementById("logout-button");

    // Transfer form
    const transferForm = document.getElementById("transfer-form");
    const receiverNameInput = document.getElementById("receiver-name");
    const transferAmountInput = document.getElementById("transfer-amount");
    const transferStatus = document.getElementById("transfer-status");

    // App state
    let currentUser = null;

    // --- API Functions ---
    async function apiRequest(endpoint, method, body) {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "An error occurred");
            }
            return await response.json();
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error);
            throw error;
        }
    }

    // --- UI Update Functions ---
    function showMainView(user) {
        currentUser = user;
        userNameSpan.textContent = user.name;
        updateBalance();
        loginView.style.display = "none";
        mainView.style.display = "block";
    }

    function showLoginView() {
        currentUser = null;
        loginForm.reset();
        transferForm.reset();
        loginError.textContent = "";
        transferStatus.textContent = "";
        mainView.style.display = "none";
        loginView.style.display = "block";
    }

    async function updateBalance() {
        if (!currentUser) return;
        try {
            const data = await apiRequest("/user-details", "POST", currentUser);
            balanceAmountP.textContent = `$${data.bank_balance.toFixed(2)}`;
        } catch (error) {
            console.error("Failed to update balance:", error);
        }
    }

    // --- Event Handlers ---
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        loginError.textContent = "";
        const name = loginNameInput.value;
        const pin = loginPinInput.value;

        try {
            await apiRequest("/authenticate", "POST", { name, pin_number: pin });
            showMainView({ name, pin_number: pin });
        } catch (error) {
            loginError.textContent = "Login failed. Please check your credentials.";
        }
    });

    logoutButton.addEventListener("click", () => {
        showLoginView();
    });

    transferForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        transferStatus.textContent = "";
        const receiverName = receiverNameInput.value;
        const amount = parseFloat(transferAmountInput.value);

        if (isNaN(amount) || amount <= 0) {
            transferStatus.textContent = "Please enter a valid amount.";
            transferStatus.style.color = "#d93025";
            return;
        }

        try {
            const result = await apiRequest("/bank-trans", "POST", {
                sender_na: currentUser.name,
                pin_number: currentUser.pin_number,
                receiver_na: receiverName,
                amount: amount,
            });
            transferStatus.textContent = "Transfer successful!";
            transferStatus.style.color = "green";
            balanceAmountP.textContent = `$${result.sender_new_balance.toFixed(2)}`;
            transferForm.reset();
        } catch (error)
        {
            transferStatus.textContent = `Transfer failed: ${error.message}`;
            transferStatus.style.color = "#d93025";
        }
    });

    // --- Initial State ---
    showLoginView();
});
