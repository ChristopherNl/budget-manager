// charts.js - Gestion des graphiques

import { storage } from "./storage.js";

class ChartManager {
	constructor() {
		this.categoryChart = null;
		this.trendChart = null;
	}

	updateCharts() {
		this.updateCategoryChart();
		this.updateTrendChart();
	}

	updateCategoryChart() {
		const ctx = document.getElementById("category-chart").getContext("2d");
		const categories = storage.getTransactionsByCategory("expense");

		// Ajouter les épargnes si présentes
		const savingsData = storage.getTransactionsByCategory("savings");
		Object.keys(savingsData).forEach((key) => {
			if (!categories[key]) {
				categories[key] = 0;
			}
			// On affiche les épargnes comme des catégories à part
		});

		const labels = Object.keys(categories);
		const data = Object.values(categories);
		const colors = [
			"#FF6384",
			"#36A2EB",
			"#FFCE56",
			"#4BC0C0",
			"#9966FF",
			"#FF9F40",
			"#FF6384",
			"#C9CBCF",
			"#FF6384",
			"#36A2EB",
			"#FFCE56",
			"#4BC0C0",
			"#9966FF",
			"#FF9F40",
		];

		if (this.categoryChart) {
			this.categoryChart.destroy();
		}

		this.categoryChart = new Chart(ctx, {
			type: "doughnut",
			data: {
				labels: labels.map((label) => this.formatCategoryLabel(label)),
				datasets: [
					{
						data: data,
						backgroundColor: colors.slice(0, labels.length),
						borderWidth: 2,
						borderColor: "var(--card-bg)",
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						position: "bottom",
						labels: {
							color: "var(--text-color)",
							padding: 20,
							usePointStyle: true,
						},
					},
				},
			},
		});
	}

	updateTrendChart() {
		const ctx = document.getElementById("trend-chart").getContext("2d");
		const monthlyData = storage.getMonthlyData();

		const labels = Object.keys(monthlyData).map((key) => {
			const [year, month] = key.split("-");
			const date = new Date(year, month - 1, 1);
			return date.toLocaleDateString("fr-FR", {
				month: "short",
				year: "numeric",
			});
		});

		const incomeData = Object.values(monthlyData).map((d) => d.income);
		const expenseData = Object.values(monthlyData).map((d) => d.expense);
		const savingsData = Object.values(monthlyData).map((d) => d.savings);

		if (this.trendChart) {
			this.trendChart.destroy();
		}

		this.trendChart = new Chart(ctx, {
			type: "bar",
			data: {
				labels: labels,
				datasets: [
					{
						label: "Revenus",
						data: incomeData,
						backgroundColor: "rgba(80, 200, 120, 0.7)",
						borderColor: "#50c878",
						borderWidth: 2,
					},
					{
						label: "Dépenses",
						data: expenseData,
						backgroundColor: "rgba(231, 76, 60, 0.7)",
						borderColor: "#e74c3c",
						borderWidth: 2,
					},
					{
						label: "Épargnes",
						data: savingsData,
						backgroundColor: "rgba(155, 89, 182, 0.7)",
						borderColor: "#9b59b6",
						borderWidth: 2,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						position: "top",
						labels: {
							color: "var(--text-color)",
							usePointStyle: true,
							padding: 20,
						},
					},
				},
				scales: {
					y: {
						beginAtZero: true,
						ticks: {
							color: "var(--text-secondary)",
							callback: function (value) {
								return value + " €";
							},
						},
						grid: {
							color: "var(--border-color)",
						},
					},
					x: {
						ticks: {
							color: "var(--text-secondary)",
						},
						grid: {
							color: "var(--border-color)",
						},
					},
				},
			},
		});
	}

	formatCategoryLabel(category) {
		const labels = {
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
		return labels[category] || category;
	}
}

export const chartManager = new ChartManager();
