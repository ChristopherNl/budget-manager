// export.js - Gestion des exports

import { storage } from "./storage.js";

class ExportManager {
	exportToCSV() {
		const transactions = storage.transactions;
		if (transactions.length === 0) {
			alert("Aucune transaction à exporter");
			return;
		}

		// Créer le contenu CSV
		let csv = "Date,Type,Catégorie,Description,Montant\n";
		transactions.forEach((t) => {
			const typeName =
				t.type === "income"
					? "Revenu"
					: t.type === "expense"
						? "Dépense"
						: "Épargne";
			csv += `${t.date},${typeName},${t.category},${t.description},${t.amount}\n`;
		});

		// Télécharger le fichier
		this.downloadFile(csv, "transactions.csv", "text/csv");
	}

	exportToPDF() {
		const transactions = storage.transactions;
		if (transactions.length === 0) {
			alert("Aucune transaction à exporter");
			return;
		}

		// Vérifier que jsPDF est chargé
		if (typeof window.jspdf === "undefined") {
			alert("La librairie jsPDF n'est pas chargée");
			return;
		}

		const { jsPDF } = window.jspdf;
		const doc = new jsPDF();

		// Titre
		doc.setFontSize(18);
		doc.setTextColor(44, 62, 80);
		doc.text("Budget Manager - Liste des Transactions", 14, 22);

		// Date
		doc.setFontSize(10);
		doc.setTextColor(127, 140, 141);
		doc.text(`Exporté le ${new Date().toLocaleDateString("fr-FR")}`, 14, 30);

		// Statistiques
		const stats = storage.getStatistics();
		doc.setFontSize(10);
		doc.setTextColor(44, 62, 80);
		doc.text(`Total Revenus: ${stats.totalIncome.toFixed(2)} €`, 14, 38);
		doc.text(`Total Dépenses: ${stats.totalExpense.toFixed(2)} €`, 14, 44);
		doc.text(`Total Épargnes: ${stats.totalSavings.toFixed(2)} €`, 14, 50);
		doc.text(`Solde: ${stats.balance.toFixed(2)} €`, 14, 56);

		// Tableau des transactions
		const tableData = transactions.map((t) => {
			const typeName =
				t.type === "income"
					? "Revenu"
					: t.type === "expense"
						? "Dépense"
						: "Épargne";
			const amount =
				t.type === "income"
					? `+${t.amount} €`
					: t.type === "expense"
						? `-${t.amount} €`
						: `⟳ ${t.amount} €`;
			return [
				this.formatDate(t.date),
				typeName,
				this.formatCategory(t.category),
				t.description,
				amount,
			];
		});

		doc.autoTable({
			startY: 64,
			head: [["Date", "Type", "Catégorie", "Description", "Montant"]],
			body: tableData,
			theme: "striped",
			headStyles: {
				fillColor: [74, 144, 226],
				textColor: [255, 255, 255],
				fontSize: 10,
				fontStyle: "bold",
			},
			styles: {
				fontSize: 9,
				cellPadding: 3,
			},
			columnStyles: {
				0: { cellWidth: 25 },
				1: { cellWidth: 30 },
				2: { cellWidth: 35 },
				3: { cellWidth: 60 },
				4: { cellWidth: 30 },
			},
		});

		// Footer
		const pageCount = doc.internal.getNumberOfPages();
		for (let i = 1; i <= pageCount; i++) {
			doc.setPage(i);
			doc.setFontSize(8);
			doc.setTextColor(127, 140, 141);
			doc.text(
				`Page ${i}/${pageCount}`,
				doc.internal.pageSize.width / 2,
				doc.internal.pageSize.height - 10,
				{ align: "center" },
			);
		}

		// Télécharger le PDF
		doc.save("transactions.pdf");
	}

	formatDate(dateString) {
		const date = new Date(dateString);
		return date.toLocaleDateString("fr-FR", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
		});
	}

	formatCategory(category) {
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

	downloadFile(content, fileName, mimeType) {
		const blob = new Blob([content], { type: mimeType });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = fileName;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	}
}

export const exportManager = new ExportManager();
