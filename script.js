//import{db}from"./firebase-config.js"
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentTransactionType = 'expense'; // 'expense' or 'income'

// DOM Elements
const form = document.getElementById('transaction-form');
const modal = document.getElementById('transaction-modal');
const typeExpenseBtn = document.getElementById('type-expense');
const typeIncomeBtn = document.getElementById('type-income');
const listContainer = document.getElementById('transaction-list');
const searchInput = document.getElementById('search-input');

// Icon and Color Mappings
const categoryStyles = {
    'Housing': { icon: 'home', color: 'bg-secondary', text: 'text-secondary', lightBg: 'bg-secondary/10' },
    'Food': { icon: 'shopping_cart', color: 'bg-tertiary', text: 'text-tertiary', lightBg: 'bg-tertiary/10' },
    'Transport': { icon: 'directions_car', color: 'bg-primary', text: 'text-primary', lightBg: 'bg-primary/10' },
    'Entertainment': { icon: 'movie', color: 'bg-outline-variant', text: 'text-on-surface-variant', lightBg: 'bg-surface-container-highest' },
    'Income': { icon: 'payments', color: 'bg-primary', text: 'text-primary', lightBg: 'bg-primary/10' },
    'Other': { icon: 'category', color: 'bg-outline-variant', text: 'text-on-surface-variant', lightBg: 'bg-surface-container-highest' }
};

// Initialize App
function init() {
    document.getElementById('date-input').valueAsDate = new Date();
    updateUI();
}

// Modal & Form Logic
document.getElementById('open-modal-btn').addEventListener('click', () => modal.classList.remove('hidden'));
document.getElementById('close-modal-btn').addEventListener('click', () => modal.classList.add('hidden'));

// Type Toggle (Expense vs Income)
typeExpenseBtn.addEventListener('click', () => {
    currentTransactionType = 'expense';
    typeExpenseBtn.className = 'flex-1 py-2 rounded-lg bg-primary text-on-primary-container text-xs font-bold transition-colors';
    typeIncomeBtn.className = 'flex-1 py-2 rounded-lg text-on-surface-variant text-xs font-bold transition-colors';
    document.getElementById('amount-input').className = "w-full bg-surface-container border-none rounded-xl py-4 text-2xl font-headline font-bold text-secondary focus:ring-2 focus:ring-secondary/20";
});

typeIncomeBtn.addEventListener('click', () => {
    currentTransactionType = 'income';
    typeIncomeBtn.className = 'flex-1 py-2 rounded-lg bg-primary text-on-primary-container text-xs font-bold transition-colors';
    typeExpenseBtn.className = 'flex-1 py-2 rounded-lg text-on-surface-variant text-xs font-bold transition-colors';
    document.getElementById('amount-input').className = "w-full bg-surface-container border-none rounded-xl py-4 text-2xl font-headline font-bold text-primary focus:ring-2 focus:ring-primary/20";
});

// Add Transaction
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const newTransaction = {
        id: Date.now(),
        title: document.getElementById('title-input').value,
        amount: parseFloat(document.getElementById('amount-input').value),
        type: currentTransactionType,
        category: document.getElementById('category-input').value,
        date: document.getElementById('date-input').value
    };

    transactions.unshift(newTransaction);
    saveData();
    updateUI();

    // Reset Form
    form.reset();
    document.getElementById('date-input').valueAsDate = new Date();
    modal.classList.add('hidden');
});

// Delete Transaction
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveData();
    updateUI();
}

// Search Filter
searchInput.addEventListener('input', (e) => {
    renderTransactions(e.target.value.toLowerCase());
});

// Update Entire UI
function updateUI() {
    updateSummary();
    renderTransactions();
    updateChart();
}

// Formats number to Indian Locale (₹1,00,000.00)
function formatCurrency(amount) {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Update Top Balances
function updateSummary() {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expenses;

    document.getElementById('total-balance').innerText = formatCurrency(balance);
    document.getElementById('total-income').innerText = formatCurrency(income);
    document.getElementById('total-expenses').innerText = formatCurrency(expenses);
}

// Render List
function renderTransactions(searchTerm = '') {
    listContainer.innerHTML = '';

    const filtered = transactions.filter(t => t.title.toLowerCase().includes(searchTerm));

    if (filtered.length === 0) {
        listContainer.innerHTML = `<p class="text-center text-on-surface-variant text-sm py-4">No transactions found.</p>`;
        return;
    }

    filtered.forEach(t => {
        const style = categoryStyles[t.category] || categoryStyles['Other'];
        const amountColor = t.type === 'income' ? 'text-primary' : 'text-secondary';
        const sign = t.type === 'income' ? '+' : '-';

        // Format Date
        const dateObj = new Date(t.date);
        const dateStr = dateObj.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

        const itemHtml = `
            <div class="flex items-center justify-between p-4 bg-surface-container-low rounded-xl relative overflow-hidden group hover:bg-surface-container transition-colors">
                <div class="absolute left-0 top-0 bottom-0 w-1 ${style.color}"></div>
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-full ${style.lightBg} flex items-center justify-center ${style.text}">
                        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">${style.icon}</span>
                    </div>
                    <div>
                        <p class="font-semibold text-sm">${t.title}</p>
                        <p class="text-on-surface-variant text-[11px]">${t.category} • ${dateStr}</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <p class="font-bold ${amountColor}">${sign}${formatCurrency(t.amount)}</p>
                    <button onclick="deleteTransaction(${t.id})" class="text-error opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-error/10 rounded">
                        <span class="material-symbols-outlined text-sm">delete</span>
                    </button>
                </div>
            </div>
        `;
        listContainer.insertAdjacentHTML('beforeend', itemHtml);
    });
}

// Update Donut Chart
function updateChart() {
    const expenses = transactions.filter(t => t.type === 'expense');
    const totalExp = expenses.reduce((acc, t) => acc + t.amount, 0);

    // Format chart total (shows 'k' if over 1000, e.g., ₹1.5k)
    document.getElementById('chart-total').innerText = totalExp > 0 ? `₹${totalExp > 1000 ? (totalExp / 1000).toFixed(1) + 'k' : totalExp.toFixed(0)}` : '₹0';

    let categories = { 'Housing': 0, 'Food': 0, 'Transport': 0, 'Others': 0 };

    expenses.forEach(t => {
        if (['Housing', 'Food', 'Transport'].includes(t.category)) {
            categories[t.category] += t.amount;
        } else {
            categories['Others'] += t.amount;
        }
    });

    let currentOffset = 0;

    ['Housing', 'Food', 'Transport', 'Others'].forEach((cat) => {
        const pctId = `pct-${cat.toLowerCase()}`;
        const chartId = `chart-${cat.toLowerCase()}`;

        if (totalExp === 0) {
            document.getElementById(pctId).innerText = '0%';
            document.getElementById(chartId).setAttribute('stroke-dasharray', '0 100');
            return;
        }

        const percentage = Math.round((categories[cat] / totalExp) * 100);
        document.getElementById(pctId).innerText = `${percentage}%`;

        // SVG math for radius 15.915 (Circumference is exactly 100)
        const dashArray = `${percentage} ${100 - percentage}`;
        document.getElementById(chartId).setAttribute('stroke-dasharray', dashArray);
        document.getElementById(chartId).setAttribute('stroke-dashoffset', -currentOffset);

        currentOffset += percentage;
    });
}

function saveData() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Start app
init();