//the data passed from the server is retrived here and it is stored inside the HTML page as JSON.
const rowsInChart = window.getChartRows();

/*
 here, we are creating a list of unique years, sorting it 
 so that it can be used as the x-axis labels.
*/
const listOfYears = [];
const duplicateOfYears = {};

for (let i = 0; i < rowsInChart.length; i++) {
  const valueOfYear = rowsInChart[i].resale_year;

  if (!duplicateOfYears[valueOfYear]) {
    duplicateOfYears[valueOfYear] = true;
    listOfYears.push(valueOfYear);
  }
}

listOfYears.sort(
    function (a, b) 
    {
        return a - b;
    }
);

/*
  here, we are grouping the prices by its flat type so that each line will represent each flat type
*/
const averagePriceByFlatType = {};

for (let i = 0; i < rowsInChart.length; i++) {
  const row = rowsInChart[i];

  const nameOfFlatType = row.flat_type;
  const year = row.resale_year;
  const averagePrice = Number(row.avg_resale_price);

  if (!averagePriceByFlatType[nameOfFlatType]) {
    averagePriceByFlatType[nameOfFlatType] = {};
  }

  averagePriceByFlatType[nameOfFlatType][year] = averagePrice;
}

/*
  here, we are converting the group data to be in the format of the Chart.js
*/
const flatTypes = Object.keys(averagePriceByFlatType);
const datasetsForTheChart = [];

for (let i = 0; i < flatTypes.length; i++) {
  const currentFlatType = flatTypes[i];

  // The price list will be built in the same order as listOfYears
  const pricePoints = [];

  for (let j = 0; j < listOfYears.length; j++) {
    const currentYear = listOfYears[j];

    // the null value will be used in the case where there are missing data points. this is so that the chart being drawn is accurate where it shows clearly where there is no data, instead of drawing the wrong chart.
    const value =
      averagePriceByFlatType[currentFlatType][currentYear] !== undefined
        ? averagePriceByFlatType[currentFlatType][currentYear]
        : null;

    pricePoints.push(value);
  }

  datasetsForTheChart.push({
    label: currentFlatType,
    data: pricePoints,
    tension: 0.2
  });
}

/*
  Here, we are using Chart.js to create the chart
*/
const canvasOfChart = document.getElementById("chart");

const flatTypeTrendChart = new Chart(canvasOfChart, {
  type: "line",
  data: {
    labels: listOfYears,
    datasets: datasetsForTheChart
  },
  options: {
    responsive: true,
    plugins: {
      legend: {
        position: "top"
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const flatType = context.dataset.label;
            const price = context.parsed.y;
            return flatType + ": " + window.formatMoney(price);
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
