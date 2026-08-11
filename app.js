const $ = (id) => document.getElementById(id);
const key = "spendwise-student-v1";
const colors = { Food: "#6258e8", Travel: "#30bf8d", Rent: "#ffab5b", Books: "#ef7890", Fun: "#55a9e9", Health: "#a879e9", Other: "#8f8a9c" };
const icons = { Food: "🍜", Travel: "🚌", Rent: "🏠", Books: "📚", Fun: "🎮", Health: "💊", Other: "✦" };
let state = JSON.parse(localStorage.getItem(key)) || { budget: 0, expenses: [], incomes: [], goal: null };
state.incomes ||= []; state.goal ??= null;
state.vaults ||= []; state.challengeDone ??= false;
const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const dateKey = (date) => date.slice(0, 7);
const selectedMonth = () => $("monthSelect").value;
const save = () => localStorage.setItem(key, JSON.stringify(state));

function monthName(key) { return new Date(`${key}-01T12:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" }); }
function expensesForMonth() { return state.expenses.filter(e => dateKey(e.date) === selectedMonth()); }
function incomeForMonth() { return state.incomes.filter(i => dateKey(i.date) === selectedMonth()); }
function showToast(message) { const t = $("toast"); t.textContent = message; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2400); }
function renderVaults() { const grid = $("vaultGrid"); if (!state.vaults.length) { grid.innerHTML = `<div class="vault-empty">No vaults yet. Create one for your emergency fund, laptop, course, or dream trip.</div>`; return; } grid.innerHTML = state.vaults.map(v => { const progress = Math.min(100, Math.round(v.saved / v.amount * 100)); return `<article class="vault-card"><div class="vault-top"><span class="vault-icon">${v.icon}</span><button data-vault-delete="${v.id}" title="Delete vault">×</button></div><h3>${escapeHTML(v.name)}</h3><p>Virtual savings vault</p><strong>${money(v.saved)} <small>/ ${money(v.amount)}</small></strong><div class="vault-track"><span style="width:${progress}%"></span></div><div class="vault-footer"><p>${progress}% complete</p><button class="vault-add" data-vault-add="${v.id}" type="button">Move money +</button></div></article>`; }).join(""); }
function populateMonths() { const current = new Date().toISOString().slice(0, 7); const select = $("monthSelect"); const chosen = select.value || current; const months = [...new Set([current, ...state.expenses.map(e => dateKey(e.date))])].sort().reverse(); select.innerHTML = months.map(m => `<option value="${m}">${monthName(m)}</option>`).join(""); select.value = months.includes(chosen) ? chosen : current; }
function render() {
  populateMonths();
  const items = expensesForMonth(); const spent = items.reduce((sum, e) => sum + e.amount, 0); const budget = state.budget;
  const incomes = incomeForMonth(); const income = incomes.reduce((sum, i) => sum + i.amount, 0); const vaultSaved = state.vaults.reduce((sum, v) => sum + v.saved, 0); const available = income - spent - vaultSaved;
  const remaining = budget - spent; const percent = budget ? Math.min(100, Math.round(spent / budget * 100)) : 0;
  $("budgetDisplay").textContent = money(budget); $("spentDisplay").textContent = money(spent); $("remainingDisplay").textContent = money(Math.max(remaining, 0));
  $("spentChange").textContent = spent ? `${items.length} expense${items.length === 1 ? "" : "s"} added` : "No expenses yet";
  $("remainingText").textContent = budget ? (remaining < 0 ? `${money(Math.abs(remaining))} over budget` : `${percent}% of budget left`) : "Set a budget to begin";
  const days = Math.max(1, new Date().getDate()); $("dailyDisplay").textContent = money(Math.round(spent / days));
  $("budgetPercent").textContent = `${percent}%`; $("budgetRing").style.background = `radial-gradient(circle,#665be8 58%,transparent 59%),conic-gradient(#a7ffcf ${percent * 3.6}deg,#ffffff3b 0deg)`;
  $("incomeDisplay").textContent = money(income); $("availableDisplay").textContent = money(Math.max(available, 0));
  $("incomeMessage").textContent = income ? `${incomes.length} income source${incomes.length === 1 ? "" : "s"} this month` : "Add your allowance, scholarship, or part-time income.";
  $("incomeBar").style.width = income ? `${Math.min(100, Math.round(spent / income * 100))}%` : "0%";
  const goal = state.goal; const saved = vaultSaved; const goalPercent = goal ? Math.min(100, Math.round(saved / goal.amount * 100)) : 0;
  $("goalName").textContent = goal ? goal.name : "Create a savings goal"; $("goalEmoji").textContent = goal ? goal.icon : "🎯";
  $("goalProgress").innerHTML = `${money(saved)} <small>saved</small>`; $("goalMessage").textContent = goal ? `${money(Math.max(goal.amount - saved, 0))} left to reach your goal.` : "Choose something worth saving for.";
  $("goalBar").style.width = `${goalPercent}%`; $("goalPercent").textContent = `${goalPercent}% complete`; $("goalTarget").textContent = goal ? `Target: ${money(goal.amount)}` : "No target set";
  renderVaults(); $("challengeStatus").textContent = state.challengeDone ? "✓ Challenge accepted" : "Not started"; $("challengeButton").textContent = state.challengeDone ? "Challenge active" : "Accept challenge";
  const totals = {}; items.forEach(e => totals[e.category] = (totals[e.category] || 0) + e.amount);
  const values = Object.entries(totals).sort((a,b) => b[1]-a[1]); let cursor = 0;
  $("donut").style.background = values.length ? `conic-gradient(${values.map(([c,v]) => { const start=cursor; cursor += (v/spent)*360; return `${colors[c]} ${start}deg ${cursor}deg`; }).join(",")})` : "conic-gradient(#edeaf7 0 360deg)";
  $("donutTotal").textContent = money(spent);
  $("categoryLegend").innerHTML = values.length ? values.slice(0,5).map(([c,v]) => `<div class="legend-item"><span class="legend-left"><i class="dot" style="background:${colors[c]}"></i>${c}</span><b>${money(v)}</b></div>`).join("") : `<span class="expense-meta">Your category totals will appear here.</span>`;
  const filter = $("filterCategory").value; const filtered = items.filter(e => filter === "All" || e.category === filter).sort((a,b) => b.date.localeCompare(a.date));
  $("expenseCount").textContent = `${filtered.length} expense${filtered.length === 1 ? "" : "s"}`;
  $("expenseList").innerHTML = filtered.length ? filtered.map(e => `<div class="expense-row"><span class="category-icon">${icons[e.category]}</span><div><div class="expense-name">${escapeHTML(e.note || e.category)}</div><div class="expense-meta">${e.category} · ${new Date(`${e.date}T12:00:00`).toLocaleDateString("en-IN", { day:"numeric", month:"short" })}</div></div><strong class="expense-amount">−${money(e.amount)}</strong><button class="delete-button" type="button" data-id="${e.id}" aria-label="Delete expense">×</button></div>`).join("") : `<div class="empty-state"><span>☁</span><h3>No expenses found.</h3><p>Try another category or add an expense.</p></div>`;
}
function escapeHTML(value) { const d = document.createElement("div"); d.textContent = value; return d.innerHTML; }

$("todayLabel").textContent = new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long" }).toUpperCase();
$("date").value = new Date().toISOString().slice(0,10);
$("expenseForm").addEventListener("submit", e => { e.preventDefault(); const amount = Number($("amount").value); if (!amount || amount < 1) return; state.expenses.push({ id: crypto.randomUUID(), amount, category: $("category").value, note: $("note").value.trim(), date: $("date").value }); save(); $("expenseForm").reset(); $("date").value = new Date().toISOString().slice(0,10); render(); showToast("Expense added successfully ✦"); });
$("expenseList").addEventListener("click", e => { const id = e.target.dataset.id; if (!id) return; state.expenses = state.expenses.filter(x => x.id !== id); save(); render(); showToast("Expense deleted"); });
$("filterCategory").addEventListener("change", render); $("monthSelect").addEventListener("change", render);
$("setBudgetButton").addEventListener("click", () => { $("budgetInput").value = state.budget || ""; $("budgetDialog").showModal(); });
$("budgetForm").addEventListener("submit", e => { if (e.submitter.value === "cancel") return; e.preventDefault(); state.budget = Number($("budgetInput").value) || 0; save(); $("budgetDialog").close(); render(); showToast("Monthly budget updated"); });
$("addIncomeButton").addEventListener("click", () => { $("incomeForm").reset(); $("incomeDate").value = new Date().toISOString().slice(0,10); $("incomeDialog").showModal(); });
$("incomeForm").addEventListener("submit", e => { if (e.submitter.value === "cancel") return; e.preventDefault(); state.incomes.push({ id: crypto.randomUUID(), amount: Number($("incomeInput").value), source: $("incomeSource").value.trim(), date: $("incomeDate").value }); save(); $("incomeDialog").close(); render(); showToast("Income added — great start ✦"); });
$("setGoalButton").addEventListener("click", () => { const goal = state.goal || {}; $("goalInput").value = goal.name || ""; $("goalAmount").value = goal.amount || ""; $("goalIcon").value = goal.icon || "🎯"; $("goalDialog").showModal(); });
$("goalForm").addEventListener("submit", e => { if (e.submitter.value === "cancel") return; e.preventDefault(); state.goal = { name: $("goalInput").value.trim(), amount: Number($("goalAmount").value), icon: $("goalIcon").value }; save(); $("goalDialog").close(); render(); showToast("Savings goal set — you can do this!"); });
$("clearButton").addEventListener("click", () => { if (!state.expenses.length || !confirm("Delete all saved expenses?")) return; state.expenses = []; save(); render(); showToast("All expenses cleared"); });
$("themeToggle").addEventListener("click", () => { document.body.classList.toggle("dark"); $("themeToggle").textContent = document.body.classList.contains("dark") ? "☀ Switch theme" : "☾ Switch theme"; });
$("openVaultButton").addEventListener("click", () => { $("vaultForm").reset(); $("vaultDialog").showModal(); });
$("vaultForm").addEventListener("submit", e => { if (e.submitter.value === "cancel") return; e.preventDefault(); state.vaults.push({ id: crypto.randomUUID(), name: $("vaultInput").value.trim(), amount: Number($("vaultAmount").value), saved: 0, icon: $("vaultIcon").value }); save(); $("vaultDialog").close(); render(); showToast("Virtual vault created ✦"); });
$("vaultGrid").addEventListener("click", e => { const deleteId = e.target.dataset.vaultDelete; if (deleteId) { state.vaults = state.vaults.filter(v => v.id !== deleteId); save(); render(); showToast("Vault removed"); return; } const addId = e.target.dataset.vaultAdd; if (!addId) return; const income = incomeForMonth().reduce((s,i)=>s+i.amount,0), spent = expensesForMonth().reduce((s,x)=>s+x.amount,0), alreadySaved = state.vaults.reduce((s,v)=>s+v.saved,0); const available = income - spent - alreadySaved; const amount = Number(prompt(`How much would you like to move into this virtual vault? Available: ${money(Math.max(available,0))}`)); if (!amount || amount <= 0) return; if (amount > available) { showToast("That is more than your available balance."); return; } state.vaults.find(v => v.id === addId).saved += amount; save(); render(); showToast("Money moved into your vault ✦"); });
$("challengeButton").addEventListener("click", () => { state.challengeDone = true; save(); render(); showToast("Challenge accepted — you’ve got this!"); });
$("splitButton").addEventListener("click", () => { const total = Number($("splitAmount").value), people = Number($("splitPeople").value); $("splitResult").textContent = total > 0 && people > 1 ? `Each person pays ${money(Math.ceil(total / people))}.` : "Add a valid bill total and at least 2 people."; });
$("futureButton").addEventListener("click", () => { const weekly = Number($("futureWeekly").value); $("futureResult").textContent = weekly > 0 ? `In 6 months, you could have ${money(weekly * 26)} — before any interest.` : "Enter the amount you can save each week."; });
$("aiOpenButton").addEventListener("click", () => { $("aiPanel").hidden = false; $("aiInput").focus(); }); $("aiCloseButton").addEventListener("click", () => $("aiPanel").hidden = true);
function wiseReply(question) { const q = question.toLowerCase(); const spent = expensesForMonth().reduce((s,e)=>s+e.amount,0), income = incomeForMonth().reduce((s,i)=>s+i.amount,0), left = income - spent; if (q.includes("vault")) return "Vaults are private saving buckets in this browser. They help you organize goals, but they do not hold real bank money."; if (q.includes("spend") || q.includes("today")) return left > 0 ? `You have ${money(left)} available this month. Before spending, keep some aside for essentials and your goal.` : "Add your income first, then I can help you decide what is safe to spend."; if (q.includes("save")) return "Try the 50–30–20 idea: essentials first, fun second, then put a small fixed amount into savings every week."; if (q.includes("help") || q.includes("work")) return "Start with a budget, add income, track expenses, then create savings goals and vaults. Your data stays in this browser."; return "I can help with your budget, saving ideas, vaults, or how SpendWise works. Try asking: Can I spend today?"; }
function addMessage(text, type) { const div = document.createElement("div"); div.className = type === "user" ? "user-message" : "bot-message"; div.textContent = text; $("aiMessages").append(div); $("aiMessages").scrollTop = $("aiMessages").scrollHeight; }
$("aiForm").addEventListener("submit", e => { e.preventDefault(); const q = $("aiInput").value.trim(); if (!q) return; addMessage(q,"user"); $("aiInput").value=""; setTimeout(() => addMessage(wiseReply(q),"bot"), 250); }); $("aiPanel").querySelector(".ai-suggestions").addEventListener("click", e => { if (!e.target.matches("button")) return; $("aiInput").value = e.target.textContent; $("aiForm").requestSubmit(); });
render();
