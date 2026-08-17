// Application principale - Orchestration de tous les modules

import { storage } from "./storage.js";
import { chartManager } from "./charts.js";
import { exportManager } from "./export.js";

class BudgetApp {
	constructor() {
		this.currentFilters = {
			type: "all",
			category: "all",
			period: "all",
		};

		this.init();
	}

	// Initialiser l'application
	init() {
		this.setupEventListeners();
		this.setupTheme();
		this.setDefaultDate();
		this.updateUI();
	}

	// Configurer les écouteurs d'événements
	setupEventListeners() {
		// Formulaire d'ajout
		document
			.getElementById("transaction-form")
			.addEventListener("submit", (e) => {
				e.preventDefault();
				this.handleAddTransaction();
			});

		// Filtres
		document.getElementById("filter-type").addEventListener("change", (e) => {
			this.currentFilters.type = e.target.value;
			this.updateUI();
		});

		document
			.getElementById("filter-category")
			.addEventListener("change", (e) => {
				this.currentFilters.category = e.target.value;
				this.updateUI();
			});

		document.getElementById("filter-period").addEventListener("change", (e) => {
			this.currentFilters.period = e.target.value;
			this.updateUI();
		});

		// Theme toggle
		document.getElementById("theme-toggle").addEventListener("click", () => {
			this.toggleTheme();
		});

		// Export
		document.getElementById("export-csv").addEventListener("click", () => {
			exportManager.exportToCSV();
		});

		document.getElementById("export-pdf").addEventListener("click", () => {
			exportManager.exportToPDF();
		});
	}

	// Configurer le thème (dark mode)
	setupTheme() {
		const savedTheme = localStorage.getItem("theme");
		if (savedTheme === "dark") {
			document.documentElement.setAttribute("data-theme", "dark");
			this.updateThemeIcon(true);
		}
	}

	// Basculer le thème
	toggleTheme() {
		const currentTheme = document.documentElement.getAttribute("data-theme");
		const newTheme = currentTheme === "dark" ? "light" : "dark";

		document.documentElement.setAttribute("data-theme", newTheme);
		localStorage.setItem("theme", newTheme);
		this.updateThemeIcon(newTheme === "dark");
	}

	// Mettre à jour l'icône du thème
	updateThemeIcon(isDark) {
		const icon = document.querySelector("#theme-toggle i");
		icon.className = isDark ? "fas fa-sun" : "fas fa-moon";
	}

	// Définir la date par défaut à aujourd'hui
	setDefaultDate() {
		const today = new Date().toISOString().split("T")[0];
		document.getElementById("date").value = today;
	}

	// Gérer l'ajout de transaction
	handleAddTransaction() {
		const description = document.getElementById("description").value.trim();
		const amount = parseFloat(document.getElementById("amount").value);
		const type = document.getElementById("type").value;
		const category = document.getElementById("category").value;
		const date = document.getElementById("date").value;

		if (!description || !amount || !date) {
			alert("Veuillez remplir tous les champs");
			return;
		}

		// Vérifier que le montant est positif
		if (amount <= 0) {
			alert("Le montant doit être supérieur à 0");
			return;
		}

		const transaction = {
			description,
			amount,
			type,
			category,
			date,
		};

		storage.addTransaction(transaction);
		this.updateUI();
		this.resetForm();

		// Message de confirmation
		const typeNames = {
			income: "💰 Revenu",
			expense: "💸 Dépense",
			savings: "🏦 Épargne",
		};
		alert(`${typeNames[type]} ajouté(e) avec succès !`);
	}

	// Réinitialiser le formulaire
	resetForm() {
		document.getElementById("transaction-form").reset();
		this.setDefaultDate();
	}

	// Mettre à jour toute l'interface
	updateUI() {
		this.updateDashboard();
		this.updateTransactionsList();
		chartManager.updateCharts();
	}

	// Mettre à jour le dashboard
	updateDashboard() {
		const stats = storage.getStatistics();

		console.log("Stats mises à jour:", stats); // Debug

		// Mettre à jour les éléments du dashboard
		const balanceElement = document.getElementById("total-balance");
		const incomeElement = document.getElementById("total-income");
		const expenseElement = document.getElementById("total-expense");
		const savingsElement = document.getElementById("total-savings");

		if (balanceElement) {
			balanceElement.textContent = `${stats.balance.toFixed(2)} €`;
		}

		if (incomeElement) {
			incomeElement.textContent = `${stats.totalIncome.toFixed(2)} €`;
		}

		if (expenseElement) {
			expenseElement.textContent = `${stats.totalExpense.toFixed(2)} €`;
		}

		if (savingsElement) {
			savingsElement.textContent = `${stats.totalSavings.toFixed(2)} €`;
			console.log("Épargnes mises à jour:", stats.totalSavings.toFixed(2)); // Debug
		} else {
			console.error("Élément total-savings non trouvé dans le DOM");
		}
	}

	// Mettre à jour la liste des transactions
	updateTransactionsList() {
		const container = document.getElementById("transactions-container");
		const filteredTransactions = storage.filterTransactions(
			this.currentFilters,
		);

		console.log("Transactions filtrées:", filteredTransactions); // Debug

		if (filteredTransactions.length === 0) {
			container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>Aucune transaction trouvée</p>
                </div>
            `;
			return;
		}

		container.innerHTML = filteredTransactions
			.map((transaction) => {
				console.log("Affichage transaction:", transaction); // Debug
				return `
                    <div class="transaction-item" data-id="${transaction.id}">
                        <div class="transaction-info">
                            <div class="transaction-description">${this.escapeHtml(transaction.description)}</div>
                            <div class="transaction-details">
                                <span class="category-badge category-${transaction.category}">${this.formatCategory(transaction.category)}</span>
                                <span class="type-badge ${transaction.type}">${this.formatType(transaction.type)}</span>
                                <span>• ${this.formatDate(transaction.date)}</span>
                            </div>
                        </div>
                        <div class="transaction-amount ${transaction.type}">
                            ${this.formatAmount(transaction)}
                        </div>
                        <div class="transaction-actions">
                            <button class="edit-btn" onclick="window.app.editTransaction(${transaction.id})" title="Modifier">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="delete-btn" onclick="window.app.deleteTransaction(${transaction.id})" title="Supprimer">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
			})
			.join("");
	}

	// Formater le montant avec le signe approprié
	formatAmount(transaction) {
		const amount = parseFloat(transaction.amount).toFixed(2);
		if (transaction.type === "income") {
			return `+ ${amount} €`;
		} else if (transaction.type === "expense") {
			return `- ${amount} €`;
		} else if (transaction.type === "savings") {
			return `⟳ ${amount} €`;
		}
		return `${amount} €`;
	}

	// Formater le type pour l'affichage
	formatType(type) {
		const typeNames = {
			income: "💰 Revenu",
			expense: "💸 Dépense",
			savings: "🏦 Épargne",
		};
		return typeNames[type] || type;
	}

	// Éditer une transaction
	editTransaction(id) {
		const transaction = storage.getTransactionById(id);
		if (!transaction) return;

		// Remplir le formulaire avec les données de la transaction
		document.getElementById("description").value = transaction.description;
		document.getElementById("amount").value = transaction.amount;
		document.getElementById("type").value = transaction.type;
		document.getElementById("category").value = transaction.category;
		document.getElementById("date").value = transaction.date;

		// Supprimer l'ancienne transaction
		storage.deleteTransaction(id);
		this.updateUI();

		// Scroller vers le formulaire
		document
			.querySelector(".transaction-form")
			.scrollIntoView({ behavior: "smooth" });
	}

	// Supprimer une transaction
	deleteTransaction(id) {
		if (confirm("Êtes-vous sûr de vouloir supprimer cette transaction ?")) {
			storage.deleteTransaction(id);
			this.updateUI();
		}
	}

	// Formater la catégorie pour l'affichage
	formatCategory(category) {
		const categoryNames = {
			alimentation: "Alimentation",
			logement: "Logement",
			transport: "Transport",
			loisirs: "Loisirs",
			sante: "Santé",
			education: "Éducation",
			shopping: "Shopping",
			autre: "Autre",
			livret_a: "Livret A",
			pel: "PEL",
			assurance_vie: "Assurance Vie",
			actions: "Actions/Bourse",
			crypto: "Crypto",
		};
		return categoryNames[category] || category;
	}

	// Formater la date pour l'affichage
	formatDate(dateString) {
		const date = new Date(dateString);
		return date.toLocaleDateString("fr-FR", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	}

	// Échapper le HTML pour éviter les injections XSS
	escapeHtml(text) {
		const div = document.createElement("div");
		div.textContent = text;
		return div.innerHTML;
	}
}

// Initialiser l'application
const app = new BudgetApp();

// Rendre l'instance accessible globalement pour les onclick
window.app = app;
