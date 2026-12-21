//the data passed from the server is retrived here and it is stored inside the HTML page as JSON.
const rowsInChart = window.getChartRows();


/*
  Here, we will be building the arrays for the chart where 
  labelsForMonth will be the labels for the x-axis representing the months, averagePrices will represent the height of the bars and countsForTransaction will be used for the tooltip.
*/
const labelsForMonth = [];
const averagePrices = [];
const countsForTransaction = [];

for (let i = 0; i < rowsInChart.length; i++) {
  const row = rowsInChart[i];

  labelsForMonth.push(row.month_name);
  averagePrices.push(Number(row.avg_resale_price));
  countsForTransaction.push(Number(row.num_resales));
}

/*
  then, here we are creating the bar chart using chart.js
*/
const canvasOfChart = document.getElementById("chart");

const chartOfPeakMonth = new Chart(canvasOfChart, {
  type: "bar",
  data: {
    labels: labelsForMonth,
    datasets: [
      {
        label: "Average resale price ($)",
        data: averagePrices
      }
    ]
  },
  options: {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          // First line in tooltip: price
          label: function (context) {
            return "Price: " + window.formatMoney(context.parsed.y);
          },

          // Second line in tooltip: how many transactions happened that month
          afterLabel: function (context) {
            const count = countsForTransaction[context.dataIndex];
            return "Transactions: " + count.toLocaleString();
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: function (value) {
            return window.formatMoney(value);
          }
        }
      }
    }
  }
});
