// storage.js - Gestion des données

class Storage {
	constructor() {
		this.transactions = this.loadTransactions();
	}

	loadTransactions() {
		const data = localStorage.getItem("transactions");
		if (data) {
			try {
				const parsed = JSON.parse(data);
				console.log("📂 Transactions chargées:", parsed);
				return parsed;
			} catch (e) {
				console.error("❌ Erreur de chargement:", e);
				return [];
			}
		}
		return [];
	}

	saveTransactions() {
		localStorage.setItem("transactions", JSON.stringify(this.transactions));
		console.log("💾 Transactions sauvegardées:", this.transactions);
	}

	addTransaction(transaction) {
		transaction.id = Date.now();
		transaction.createdAt = new Date().toISOString();
		this.transactions.push(transaction);
		this.saveTransactions();
		console.log("✅ Transaction ajoutée:", transaction);
		return transaction;
	}

	deleteTransaction(id) {
		this.transactions = this.transactions.filter((t) => t.id !== id);
		this.saveTransactions();
	}

	getTransactionById(id) {
		return this.transactions.find((t) => t.id === id);
	}

	updateTransaction(id, updatedTransaction) {
		const index = this.transactions.findIndex((t) => t.id === id);
		if (index !== -1) {
			this.transactions[index] = {
				...this.transactions[index],
				...updatedTransaction,
			};
			this.saveTransactions();
			return this.transactions[index];
		}
		return null;
	}

	getStatistics() {
		let totalIncome = 0;
		let totalExpense = 0;
		let totalSavings = 0;

		this.transactions.forEach((t) => {
			const amount = parseFloat(t.amount) || 0;
			if (t.type === "income") {
				totalIncome += amount;
			} else if (t.type === "expense") {
				totalExpense += amount;
			} else if (t.type === "savings") {
				totalSavings += amount;
				console.log("💰 Épargne trouvée:", t.description, amount); // Debug
			}
		});

		const stats = {
			totalIncome,
			totalExpense,
			totalSavings,
			balance: totalIncome - totalExpense - totalSavings,
		};

		console.log("📊 Statistiques calculées:", stats);
		return stats;
	}

	filterTransactions(filters) {
		let filtered = [...this.transactions];

		if (filters.type !== "all") {
			filtered = filtered.filter((t) => t.type === filters.type);
		}

		if (filters.category !== "all") {
			filtered = filtered.filter((t) => t.category === filters.category);
		}

		if (filters.period === "month") {
			const now = new Date();
			const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
			filtered = filtered.filter((t) => new Date(t.date) >= monthStart);
		} else if (filters.period === "year") {
			const now = new Date();
			const yearStart = new Date(now.getFullYear(), 0, 1);
			filtered = filtered.filter((t) => new Date(t.date) >= yearStart);
		}

		// Trier par date décroissante (plus récent d'abord)
		filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

		return filtered;
	}

	getTransactionsByCategory(type = null) {
		let transactions = this.transactions;
		if (type) {
			transactions = transactions.filter((t) => t.type === type);
		}

		const categories = {};
		transactions.forEach((t) => {
			if (!categories[t.category]) {
				categories[t.category] = 0;
			}
			categories[t.category] += parseFloat(t.amount) || 0;
		});
		return categories;
	}

	getMonthlyData() {
		const monthlyData = {};
		const now = new Date();

		// Obtenir les 6 derniers mois
		for (let i = 5; i >= 0; i--) {
			const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
			const key = date.toISOString().slice(0, 7);

			let income = 0;
			let expense = 0;
			let savings = 0;

			this.transactions.forEach((t) => {
				const transDate = new Date(t.date);
				if (
					transDate.getMonth() === date.getMonth() &&
					transDate.getFullYear() === date.getFullYear()
				) {
					const amount = parseFloat(t.amount) || 0;
					if (t.type === "income") {
						income += amount;
					} else if (t.type === "expense") {
						expense += amount;
					} else if (t.type === "savings") {
						savings += amount;
					}
				}
			});

			monthlyData[key] = { income, expense, savings };
		}

		return monthlyData;
	}

	clearAllTransactions() {
		this.transactions = [];
		this.saveTransactions();
	}
}

export const storage = new Storage();
