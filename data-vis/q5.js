
//the data passed from the server is retrived here and it is stored inside the HTML page as JSON.
const rowsInChart = window.getChartRows();

/*
  here, we are getting the list of the unique years from the dataset and we will push all the years into the array and remove the duplicate of the same years and then the final list gets sorted in the increasing order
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
  here, the data gets grouped by flat model where each line will represent the number of flat models sold each year. 
  }
*/
const countsOfResaleByFlatModel = {};

for (let i = 0; i < rowsInChart.length; i++) {
  const row = rowsInChart[i];
  const nameOfModel = row.flat_model;
  const yearOfTransaction = row.resale_year;
  const resaleCount = Number(row.num_resales);

  // an empty object would be created in case a model has not been added before
  if (!countsOfResaleByFlatModel[nameOfModel]) {
    countsOfResaleByFlatModel[nameOfModel] = {};
  }

  //then, here we store the count of the resale flats sold for that model by the name of the model and then its year of transaction.
  countsOfResaleByFlatModel[nameOfModel][yearOfTransaction] = resaleCount;
}

/*
  finally, we convert the grouped data into the format of the Chart.js whereby now each model will represent one line on the chart
*/
const datasetsForTheChart = [];
const nameOfModels = Object.keys(countsOfResaleByFlatModel);

for (let i = 0; i < nameOfModels.length; i++) {
  const currentModel = nameOfModels[i];

  //the data array will be built in the same order as listOfYears
  const modelDataPoints = [];

  for (let j = 0; j < listOfYears.length; j++) {
    const currentYear = listOfYears[j];

    // 0 will be used if there is no data for that year
    const value =
      countsOfResaleByFlatModel[currentModel][currentYear] !== undefined
        ? countsOfResaleByFlatModel[currentModel][currentYear]
        : 0;

    modelDataPoints.push(value);
  }

  datasetsForTheChart.push({
    label: currentModel,
    data: modelDataPoints,
    tension: 0.2
  });
}

/*
  finally, we create the line chart using Chart.js
*/
const canvasOfChart = document.getElementById("chart");

const modelTrendChart = new Chart(canvasOfChart, {
  type: "line",
  data: {
    labels: listOfYears,
    datasets: datasetsForTheChart
  },
  options: {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          label: function (context) {
            const modelLabel = context.dataset.label;
            const countValue = context.parsed.y;
            return modelLabel + ": " + Number(countValue).toLocaleString() + " resales";
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: function (value) {
            return Number(value).toLocaleString();
          }
        }
      }
    }
  }
});
